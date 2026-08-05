# GameBridge Backend

Production-ready backend service for GameBridge built with Express, TypeScript, and Socket.IO.

## Tech Stack
- **Node.js** & **TypeScript**
- **Express** (API framework)
- **Socket.IO** (Real-time bidirectional event-driven communication)
- **winston** (Structured logging library)
- **Jest** & **supertest** (Testing framework)

## Setup & Running Instructions

### 1. Installation
Clone the repository or navigate to this folder and run:
```bash
npm install
```

### 2. Configure Environment Variables
Modify the `.env` file at the root directory if you need to adjust port numbers, environment types, or CORS origins:
```env
PORT=5000
NODE_ENV=development
CORS_ORIGIN=*
LOG_LEVEL=info
```

### 3. Start Development Server
Run the local dev environment with hot reloading:
```bash
npm run dev
```

### 4. Build and Production Run
Compile TypeScript code to JavaScript:
```bash
npm run build
```
Run the compiled production server:
```bash
npm start
```

### 5. Run Automated Tests
Run unit tests:
```bash
npm run test
```

---

## API Documentation

### HTTP REST Endpoints

#### 1. Health Check
* **Route**: `GET /health`
* **Response**: `200 OK`
```json
{
  "success": true,
  "timestamp": "2026-07-13T16:44:00.000Z",
  "uptime": 12.34,
  "status": "UP"
}
```

#### 2. Get System & Device Status
* **Route**: `GET /status`
* **Response**: `200 OK`
```json
{
  "success": true,
  "data": {
    "totalConnectedDevices": 1,
    "activeStreamsCount": 0,
    "devicesList": [
      {
        "deviceId": "gb-android-9a8b7c-...",
        "deviceName": "MyAndroidController",
        "deviceType": "android",
        "connectionStatus": "registered",
        "isStreaming": false,
        "connectedAt": "2026-07-13T16:44:10.000Z"
      }
    ]
  }
}
```

#### 3. Connect/Register Device
* **Route**: `POST /connect`
* **Headers**: `Content-Type: application/json`
* **Request Body** (All fields are optional):
```json
{
  "deviceId": "custom-id-optional",
  "deviceName": "MyAndroidController",
  "deviceType": "android" 
}
```
* Note: If `deviceId` is omitted, the server automatically generates a unique device ID (e.g. `gb-android-[uuid]`).
* **Response**: `200 OK`
```json
{
  "success": true,
  "message": "Device registration successful",
  "data": {
    "deviceId": "gb-android-e590...",
    "deviceName": "MyAndroidController",
    "deviceType": "android",
    "connectionStatus": "registered",
    "connectedAt": "2026-07-13T16:44:10.000Z",
    "isStreaming": false
  }
}
```

#### 4. Disconnect Device
* **Route**: `POST /disconnect`
* **Headers**: `Content-Type: application/json`
* **Request Body**:
```json
{
  "deviceId": "gb-android-e590..."
}
```
* **Response**: `200 OK`
```json
{
  "success": true,
  "message": "Device disconnected successfully"
}
```

#### 5. Get WebRTC ICE Servers Configuration
* **Route**: `GET /webrtc/config`
* **Response**: `200 OK`
```json
{
  "success": true,
  "data": {
    "iceServers": [
      {
        "urls": "stun:stun.l.google.com:19302"
      },
      {
        "urls": "turn:your-turn-server.com:3478",
        "username": "placeholder-username",
        "credential": "placeholder-password"
      }
    ]
  }
}
```

---

## Socket.IO Real-time Events

Connection URL: `ws://localhost:5000` (or whichever port is defined in `.env`)

Clients should supply parameters when connecting:
```javascript
const socket = io('ws://localhost:5000', {
  query: { 
    deviceId: 'gb-android-e590...', 
    deviceName: 'MyAndroidController',
    deviceType: 'android'
  }
});
```

### Event Reference

| Event Name | Direction | Payload Description |
| :--- | :--- | :--- |
| `device-connected` | Server -> Clients (Broadcast) | Broadcasted when a device connects via socket.<br>`{ deviceId, deviceName, socketId }` |
| `device-disconnected` | Server -> Clients (Broadcast) | Broadcasted when a socket connection closes.<br>`{ deviceId, reason }` |
| `status-update` | Server -> Clients (Broadcast) | Broadcasted automatically on any status changes.<br>`{ totalConnectedDevices, activeStreamsCount, devicesList }` |
| `stream-start` | Client -> Server / Server -> Clients | Request start streaming / Broadcast stream start state.<br>`{ deviceId }` |
| `stream-stop` | Client -> Server / Server -> Clients | Request stop streaming / Broadcast stream stop state.<br>`{ deviceId }` |
| `controller-input` | Client -> Server -> Clients | Real-time payload with gamepad/button axes state.<br>`{ deviceId, data }` |
| `webrtc-offer` | Client -> Server / Server -> Client | Route SDP Offer to target peer.<br>Client payload: `{ targetDeviceId, sdp }`<br>Relayed payload: `{ senderDeviceId, sdp }` |
| `webrtc-answer` | Client -> Server / Server -> Client | Route SDP Answer to target peer.<br>Client payload: `{ targetDeviceId, sdp }`<br>Relayed payload: `{ senderDeviceId, sdp }` |
| `webrtc-ice-candidate` | Client -> Server / Server -> Client | Route ICE candidate to target peer.<br>Client payload: `{ targetDeviceId, candidate }`<br>Relayed payload: `{ senderDeviceId, candidate }` |
| `webrtc-error` | Server -> Client | Sent when target peer is offline or not associated.<br>`{ message, targetDeviceId, event }` |
