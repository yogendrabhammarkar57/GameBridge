export interface Device {
  deviceId: string;
  deviceName: string;
  deviceType: 'android' | 'xbox' | string;
  connectionStatus: 'connected' | 'disconnected' | 'pairing' | string;
  connectedAt?: string;
  isStreaming?: boolean;
  lastInputReceived?: string | number;
  ipAddress?: string;
  signalStrength?: 'poor' | 'good' | 'excellent';
  latency?: number; // in ms
}

export interface SessionData {
  activeSession: boolean;
  viewer?: {
    id?: string;
    userAgent?: string;
    ip?: string;
    deviceName?: string;
  } | null;
  android?: {
    id?: string;
    deviceName?: string;
    ip?: string;
  } | null;
  connected: boolean;
}

export interface Game {
  id: string;
  title: string;
  genre: string;
  coverUrl: string;
  recommendedFps: number;
  popularity: number; // 1-5 stars
}

export interface StreamPreset {
  id: string;
  name: string;
  resolution: '1080p' | '720p' | '1440p';
  fps: 60 | 120 | 30;
  bitrate: number; // in Mbps
  latencyMode: 'ultra-low' | 'balanced' | 'high-fidelity';
}

export interface DiagnosticLog {
  timestamp: string;
  type: 'info' | 'warning' | 'error' | 'success';
  message: string;
}
