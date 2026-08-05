import crypto from 'crypto';
import { logger } from '../utils/logger';
import { Device, deviceService } from './device.service';

export interface ActiveSession {
    sessionId: string;
    viewerId: string;
    androidDeviceId: string;
    createdAt: Date;
    status: 'active' | 'paired';
}

export interface SessionUpdatedPayload {
    activeSession: ActiveSession | null;
    viewer: Partial<Device> | null;
    android: Partial<Device> | null;
    connected: boolean;
}

export class SessionService {
    private activeSession: ActiveSession | null = null;
    public onSessionUpdate?: (payload: SessionUpdatedPayload) => void;

    /**
     * Get the single active streaming session if present.
     */
    public getActiveSession(): ActiveSession | null {
        return this.activeSession;
    }

    /**
     * Check if an active session exists.
     */
    public hasActiveSession(): boolean {
        return this.activeSession !== null;
    }

    /**
     * Return all active sessions array.
     */
    public getAllSessions(): ActiveSession[] {
        return this.activeSession ? [this.activeSession] : [];
    }

    /**
     * Create or update the active session between a viewer and an Android device.
     */
    public createSession(viewerId: string, androidDeviceId: string): ActiveSession {
        if (this.activeSession && this.activeSession.viewerId === viewerId && this.activeSession.androidDeviceId === androidDeviceId) {
            logger.info(`Session already active between Viewer (${viewerId}) and Android (${androidDeviceId})`);
            return this.activeSession;
        }

        const session: ActiveSession = {
            sessionId: crypto.randomUUID(),
            viewerId,
            androidDeviceId,
            createdAt: new Date(),
            status: 'active',
        };

        this.activeSession = session;
        logger.info(`[SessionService] Automatic session created: ${session.sessionId} (Viewer: ${viewerId}, Android: ${androidDeviceId})`);

        this.notifySessionUpdate();
        return session;
    }

    /**
     * Remove / clear the active session.
     */
    public clearSession(): boolean {
        if (!this.activeSession) {
            return false;
        }

        logger.info(`[SessionService] Clearing active session: ${this.activeSession.sessionId}`);
        this.activeSession = null;
        this.notifySessionUpdate();
        return true;
    }

    /**
     * Synchronize session state based on currently connected devices and viewers.
     * Automatically creates a session if 1 Viewer and 1 Android device are present,
     * or tears down the session if either disconnects.
     */
    public syncAutomaticSession(currentViewerId?: string): void {
        const devices = deviceService.getAllDevices();

        // Find connected Android device
        const androidDevice = devices.find(
            d => (d.deviceType === 'android' || d.deviceId.startsWith('gb-android') || d.deviceName.toLowerCase().includes('android')) &&
            d.connectionStatus === 'connected'
        );

        // Determine viewer ID (from param, existing active session, or connected web device)
        let viewerId = currentViewerId;
        if (!viewerId && this.activeSession) {
            viewerId = this.activeSession.viewerId;
        }

        if (!viewerId) {
            const webDevice = devices.find(d => d.deviceType === 'web' && d.connectionStatus === 'connected');
            if (webDevice && webDevice.socketId) {
                viewerId = webDevice.socketId;
            }
        }

        if (androidDevice && viewerId) {
            // Both Viewer and Android device exist -> ensure active session exists
            if (!this.activeSession || this.activeSession.androidDeviceId !== androidDevice.deviceId || this.activeSession.viewerId !== viewerId) {
                this.createSession(viewerId, androidDevice.deviceId);
            }
        } else {
            // Either Viewer or Android device is missing -> clear session
            if (this.activeSession) {
                logger.info(`[SessionService] Teardown triggered: Android connected = ${!!androidDevice}, Viewer connected = ${!!viewerId}`);
                this.clearSession();
            }
        }
    }

    /**
     * Build and emit the session-updated payload.
     */
    public getSessionPayload(): SessionUpdatedPayload {
        if (!this.activeSession) {
            return {
                activeSession: null,
                viewer: null,
                android: null,
                connected: false,
            };
        }

        const androidDev = deviceService.getDevice(this.activeSession.androidDeviceId) || null;
        const viewerDev = deviceService.getDeviceBySocketId(this.activeSession.viewerId) || {
            deviceId: this.activeSession.viewerId,
            deviceName: 'Viewer App',
            deviceType: 'web',
            socketId: this.activeSession.viewerId,
            connectionStatus: 'connected',
        };

        return {
            activeSession: this.activeSession,
            viewer: viewerDev,
            android: androidDev,
            connected: androidDev !== null && androidDev.connectionStatus === 'connected',
        };
    }

    /**
     * Notify subscribers of session update.
     */
    public notifySessionUpdate(): void {
        if (this.onSessionUpdate) {
            this.onSessionUpdate(this.getSessionPayload());
        }
    }
}

export const sessionService = new SessionService();
export default sessionService;
