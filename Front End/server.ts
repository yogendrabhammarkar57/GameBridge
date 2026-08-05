import express from "express";
import path from "path";
import { createServer as createHttpServer } from "http";
import { Server as SocketServer } from "socket.io";
import { createServer as createViteServer } from "vite";

interface Device {
  id: string;
  name: string;
  type: 'android' | 'xbox';
  status: 'connected' | 'disconnected';
  ipAddress: string;
  signalStrength: 'excellent' | 'good' | 'poor';
  latency?: number;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  const httpServer = createHttpServer(app);
  const io = new SocketServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  // Server-authoritative state
  let devices: Device[] = [
    { id: 'dev-1', name: 'Google Pixel 8 Pro', type: 'android', status: 'connected', ipAddress: '192.168.1.144', signalStrength: 'excellent', latency: 3 },
    { id: 'dev-2', name: 'Xbox Series S Edge', type: 'xbox', status: 'connected', ipAddress: '192.168.1.189', signalStrength: 'excellent', latency: 4 },
  ];

  let isStreaming = true;
  let activeGameId = 'game-1';
  let activePresetId = 'preset-pro';
  let codec = 'h265';
  let audioSource = 'game-only';
  let mtuSize = '1400';
  let volume = 80;
  
  // Speed test state
  let speedTestRunning = false;
  let speedTestProgress = 0;

  // Track button presses history
  let buttonPressedHistory = ['RT', 'A', 'X', 'LT'];

  // Logs state
  let logs = [
    { timestamp: '10:04:12', type: 'success', message: 'GameBridge signaling server connected.' },
    { timestamp: '10:04:13', type: 'info', message: 'Binding local WebRTC ICE candidates on 192.168.1.144' },
    { timestamp: '10:04:13', type: 'info', message: 'Registered Xbox Series S client on port 3000' },
    { timestamp: '10:04:14', type: 'success', message: 'H.265 hardware acceleration pipeline established!' },
    { timestamp: '10:04:15', type: 'info', message: 'Peer-to-peer data channel secured with DTLSv1.2 handshake.' }
  ];

  function addLog(type: string, message: string) {
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    const newLog = { timestamp: timeStr, type, message };
    logs.unshift(newLog);
    if (logs.length > 50) logs.pop();
    io.emit("log-added", newLog);
  }

  // Socket.io connection logic
  io.on("connection", (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Send initial state to the client
    socket.emit("initial-state", {
      devices,
      isStreaming,
      activeGameId,
      activePresetId,
      codec,
      audioSource,
      mtuSize,
      volume,
      buttonPressedHistory,
      logs,
      speedTestRunning,
      speedTestProgress
    });

    // Handle updates
    socket.on("toggle-device", (deviceId: string) => {
      devices = devices.map(d => {
        if (d.id === deviceId) {
          const newStatus = d.status === 'connected' ? 'disconnected' : 'connected';
          const msg = newStatus === 'connected' 
            ? `${d.name} has re-established WebRTC handshake correlation.`
            : `${d.name} link suspended by host request.`;
          addLog(newStatus === 'connected' ? 'success' : 'warning', msg);
          return {
            ...d,
            status: newStatus,
            latency: newStatus === 'connected' ? Math.floor(3 + Math.random() * 5) : undefined
          };
        }
        return d;
      });
      io.emit("devices-updated", devices);
    });

    socket.on("set-streaming", (status: boolean) => {
      isStreaming = status;
      addLog(status ? 'success' : 'warning', status ? 'Casting stream pipeline activated.' : 'User requested full stream system pause.');
      io.emit("streaming-updated", isStreaming);
    });

    socket.on("set-active-game", (gameId: string) => {
      activeGameId = gameId;
      io.emit("active-game-updated", activeGameId);
    });

    socket.on("set-active-preset", (presetId: string) => {
      activePresetId = presetId;
      io.emit("active-preset-updated", activePresetId);
    });

    socket.on("set-codec", (newCodec: string) => {
      codec = newCodec;
      addLog('info', `Encoder codec updated to ${newCodec.toUpperCase()}`);
      io.emit("codec-updated", codec);
    });

    socket.on("set-audio-source", (source: string) => {
      audioSource = source;
      addLog('info', `Audio feed routing set to ${source}`);
      io.emit("audio-source-updated", audioSource);
    });

    socket.on("set-mtu-size", (size: string) => {
      mtuSize = size;
      addLog('info', `MTU payload frame size updated to ${size} bytes`);
      io.emit("mtu-size-updated", mtuSize);
    });

    socket.on("set-volume", (vol: number) => {
      volume = vol;
      io.emit("volume-updated", volume);
    });

    // Simulate key/button press
    socket.on("button-press", (btn: string) => {
      const latency = Number((3.5 + Math.random() * 1.5).toFixed(1));
      buttonPressedHistory = [btn, ...buttonPressedHistory.slice(0, 9)];
      io.emit("button-pressed", { button: btn, latency, history: buttonPressedHistory });
      addLog('success', `Direct Controller Input Register: Button [${btn}] received in ${latency}ms.`);
    });

    // Reset stream from menu
    socket.on("reset-stream", () => {
      isStreaming = false;
      buttonPressedHistory = [];
      addLog('warning', 'User requested full stream system reset.');
      io.emit("streaming-updated", isStreaming);
      io.emit("button-pressed", { button: 'NONE', latency: 0, history: [] });
    });

    // Trigger Speedtest
    socket.on("run-speedtest", () => {
      if (speedTestRunning) return;
      speedTestRunning = true;
      speedTestProgress = 0;
      io.emit("speedtest-started");

      addLog('info', 'Calibrating network loopback connection speeds...');

      const interval = setInterval(() => {
        speedTestProgress += 10;
        if (speedTestProgress >= 100) {
          clearInterval(interval);
          speedTestRunning = false;
          speedTestProgress = 100;

          const result = {
            ping: Math.floor(3 + Math.random() * 2),
            download: Math.floor(190 + Math.random() * 180),
            upload: Math.floor(85 + Math.random() * 45),
            jitter: Math.floor(1 + Math.random() * 2),
            rating: 'Excellent' as const,
            message: 'Your local WebRTC P2P signaling is perfectly clean. Stream bandwidth supports lossless 4K casting.'
          };

          io.emit("speedtest-completed", result);
          addLog('success', 'Local loopback network performance speedtest calibrated successfully.');
        } else {
          io.emit("speedtest-progress", speedTestProgress);
        }
      }, 180);
    });

    // Run custom diagnostics
    socket.on("run-diagnostics", () => {
      addLog('info', 'Initiating full GameBridge connection diagnostics trace...');
      
      setTimeout(() => {
        addLog('success', 'WebRTC Signaling handshake: SUCCESS (DTLS correlated)');
      }, 400);

      setTimeout(() => {
        addLog('success', 'Local ICE Candidate Correlation: STUN response binds within 2ms.');
      }, 800);

      setTimeout(() => {
        addLog('warning', 'Wi-Fi Network evaluation: Detected minor 2.4GHz interference. Sub-5ms stream requires 5GHz link.');
      }, 1200);

      setTimeout(() => {
        addLog('success', 'Tracer Completed. No raw socket packet drops or hardware exceptions detected.');
        io.emit("diagnostics-completed");
      }, 1600);
    });

    // Trigger device scanning pairing
    socket.on("scan-android", () => {
      io.emit("scan-android-started");
      setTimeout(() => {
        devices = devices.map(d => d.type === 'android' ? { ...d, status: 'connected' as const } : d);
        io.emit("devices-updated", devices);
        io.emit("scan-android-completed");
        addLog('success', 'Android discovery completes: Google Pixel 8 Pro correlation confirmed.');
      }, 1500);
    });

    socket.on("scan-xbox", () => {
      io.emit("scan-xbox-started");
      setTimeout(() => {
        devices = devices.map(d => d.type === 'xbox' ? { ...d, status: 'connected' as const } : d);
        io.emit("devices-updated", devices);
        io.emit("scan-xbox-completed");
        addLog('success', 'Xbox Series S Edge link secured on active socket port 3000.');
      }, 1500);
    });

    socket.on("generate-pin", () => {
      const p1 = Math.floor(100 + Math.random() * 900);
      const p2 = Math.floor(100 + Math.random() * 900);
      const pin = `${p1} ${p2}`;
      socket.emit("pin-generated", pin);
      addLog('success', `Refreshed pairing token PIN to [${p1} ${p2}]. Valid for 5 minutes.`);
    });

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  // Emit dynamic jitter metric updates for connected stream
  setInterval(() => {
    const isAndroidConnected = devices.find(d => d.type === 'android')?.status === 'connected';
    if (isStreaming && isAndroidConnected) {
      const liveLatency = Number((3.8 + Math.random() * 0.8).toFixed(1));
      const packetLoss = Number((Math.random() * 0.015).toFixed(3));
      io.emit("metrics-update", {
        liveLatency,
        packetLoss
      });
    }
  }, 1500);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
