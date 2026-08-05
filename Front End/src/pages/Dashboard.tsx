import { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  Play, Pause, Sliders, Smartphone, Tv, Cpu, ShieldCheck, Activity, 
  Gamepad2, Volume2, Info, ChevronRight, Zap, Bell, Sun, Moon, User, 
  Settings as SettingsIcon, Terminal, CheckCircle2, AlertTriangle, RefreshCw, 
  Layers, Wifi, ShieldAlert, LogOut, ExternalLink, HelpCircle, ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Game, StreamPreset, Device, DiagnosticLog } from '../types';
import { useSocket } from '../hooks/useSocket';
import { useDevices } from '../hooks/useDevices';

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'home';

  const setActiveTab = (tab: string) => {
    setSearchParams({ tab });
  };

  // State: Theme
  const [isLightTheme, setIsLightTheme] = useState(false);

  // State: Dropdown Toggles
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  // Mock Games Library
  const games: Game[] = [
    { id: 'game-1', title: 'League of Legends: Wild Rift', genre: 'MOBA', coverUrl: '🎮', recommendedFps: 120, popularity: 5 },
    { id: 'game-2', title: 'Genshin Impact Mobile', genre: 'RPG', coverUrl: '⚔️', recommendedFps: 60, popularity: 5 },
    { id: 'game-3', title: 'Minecraft PE', genre: 'Sandbox', coverUrl: '🧱', recommendedFps: 120, popularity: 4 },
    { id: 'game-4', title: 'RetroArch: GBA Emulator', genre: 'Emulator', coverUrl: '🕹️', recommendedFps: 60, popularity: 4 },
    { id: 'game-5', title: 'Brawl Stars', genre: 'Action', coverUrl: '💥', recommendedFps: 120, popularity: 5 },
    { id: 'game-6', title: 'Grid Autosport', genre: 'Racing', coverUrl: '🏎️', recommendedFps: 60, popularity: 4 },
  ];

  // Presets State
  const streamPresets: StreamPreset[] = [
    { id: 'preset-pro', name: 'Pro Gaming', resolution: '720p', fps: 120, bitrate: 12, latencyMode: 'ultra-low' },
    { id: 'preset-cinema', name: 'Cinematic HD', resolution: '1080p', fps: 60, bitrate: 18, latencyMode: 'balanced' },
    { id: 'preset-eco', name: 'Bandwidth Saver', resolution: '720p', fps: 30, bitrate: 4, latencyMode: 'high-fidelity' },
  ];

  // Socket hook
  const { isConnected, socket, emit } = useSocket();

  // Unified Devices source of truth from custom useDevices hook
  const {
    devices,
    connectedCount,
    session,
    isSessionActive,
  } = useDevices();

  // State: Streaming states
  const [activeGame, setActiveGame] = useState<Game>(games[0]);
  const [activePreset, setActivePreset] = useState<StreamPreset>(streamPresets[0]);
  const [isStreaming, setIsStreaming] = useState(true);
  const [bitrate, setBitrate] = useState<number>(12); // Mbps
  const [fps, setFps] = useState<number>(120);
  const [resolution, setResolution] = useState<'1080p' | '720p' | '1440p'>('720p');
  const [volume, setVolume] = useState<number>(80);

  // Encoders/Settings State
  const [audioSource, setAudioSource] = useState('game-only');
  const [codec, setCodec] = useState('h265');
  const [mtuSize, setMtuSize] = useState('1400');
  const [latencyPreference, setLatencyPreference] = useState('ultra-low');

  // Controller Mapping Simulation States
  const [lastKeyPressed, setLastKeyPressed] = useState<string>('NONE');
  const [keyLatency, setKeyLatency] = useState<number>(4.2);
  const [buttonPressedHistory, setButtonPressedHistory] = useState<string[]>(['RT', 'A', 'X', 'LT']);

  // Performance simulation metrics that fluctuate slightly
  const [liveLatency, setLiveLatency] = useState(4.2);
  const [liveFps, setLiveFps] = useState(120);
  const [packetLoss, setPacketLoss] = useState(0.00);

  // State: Notifications
  const [notifications, setNotifications] = useState([
    { id: 'notif-1', text: 'Android device successfully paired via WebRTC', time: 'Just now', read: false, type: 'success' },
    { id: 'notif-2', text: 'Sub-5ms stream latency optimization activated', time: '5 mins ago', read: false, type: 'info' },
    { id: 'notif-3', text: 'Low signal speed warning: Consider 5GHz Wi-Fi for 120 FPS', time: '1 hour ago', read: true, type: 'warning' }
  ]);

  // State: Logs List
  const [logs, setLogs] = useState<DiagnosticLog[]>([
    { timestamp: '10:04:12', type: 'success', message: 'GameBridge signaling server connected.' },
    { timestamp: '10:04:13', type: 'info', message: 'Binding local WebRTC ICE candidates on 192.168.1.144' },
    { timestamp: '10:04:13', type: 'info', message: 'Registered Xbox client on port 3000' },
    { timestamp: '10:04:14', type: 'success', message: 'H.265 hardware acceleration pipeline established!' },
    { timestamp: '10:04:15', type: 'info', message: 'Peer-to-peer data channel secured with DTLSv1.2 handshake.' }
  ]);
  const [isRefreshingLogs, setIsRefreshingLogs] = useState(false);

  // State: Devices Pairing Variables
  const [isScanningAndroid, setIsScanningAndroid] = useState(false);
  const [isScanningXbox, setIsScanningXbox] = useState(false);
  const [scanMessage, setScanMessage] = useState('');
  const [pinCode, setPinCode] = useState('492 815');
  const [isGeneratingPin, setIsGeneratingPin] = useState(false);

  // Speed test simulation states
  const [speedTestRunning, setSpeedTestRunning] = useState(false);
  const [speedTestProgress, setSpeedTestProgress] = useState(0);
  const [speedTestResult, setSpeedTestResult] = useState<{
    ping: number;
    download: number;
    upload: number;
    jitter: number;
    rating: 'Excellent' | 'Good' | 'Poor';
    message: string;
  } | null>({
    ping: 4,
    download: 245,
    upload: 110,
    jitter: 1,
    rating: 'Excellent',
    message: 'Local Wi-Fi link fully calibrated. Sub-10ms GameBridge pipeline verified.'
  });

  // Recent Sessions list
  const recentSessions = [
    { id: 's-1', game: 'League of Legends: Wild Rift', device: 'Android Device', date: 'Just now', duration: '42 min', latency: '4.1ms', data: '5.2 GB' },
    { id: 's-2', game: 'Genshin Impact Mobile', device: 'Android Device', date: 'Yesterday', duration: '1h 15m', latency: '3.8ms', data: '9.1 GB' },
    { id: 's-3', game: 'RetroArch: GBA Emulator', device: 'Razer Edge Console', date: '3 days ago', duration: '24 min', latency: '4.5ms', data: '2.8 GB' },
    { id: 's-4', game: 'Brawl Stars', device: 'Samsung Galaxy S23', date: '1 week ago', duration: '1h 04m', latency: '5.0ms', data: '7.4 GB' },
  ];

  // Socket.io integration effects
  useEffect(() => {
    if (!socket) return;

    socket.on('initial-state', (state: any) => {
      setIsStreaming(state.isStreaming);
      const foundGame = games.find(g => g.id === state.activeGameId);
      if (foundGame) setActiveGame(foundGame);
      const foundPreset = streamPresets.find(p => p.id === state.activePresetId);
      if (foundPreset) {
        setActivePreset(foundPreset);
        setBitrate(foundPreset.bitrate);
        setFps(foundPreset.fps);
        setResolution(foundPreset.resolution);
      }
      setCodec(state.codec);
      setAudioSource(state.audioSource);
      setMtuSize(state.mtuSize);
      setVolume(state.volume);
      setButtonPressedHistory(state.buttonPressedHistory);
      setLogs(state.logs);
      setSpeedTestRunning(state.speedTestRunning);
      setSpeedTestProgress(state.speedTestProgress);
    });

    socket.on('streaming-updated', (streamingStatus: boolean) => {
      setIsStreaming(streamingStatus);
    });

    socket.on('active-game-updated', (gameId: string) => {
      const foundGame = games.find(g => g.id === gameId);
      if (foundGame) setActiveGame(foundGame);
    });

    socket.on('active-preset-updated', (presetId: string) => {
      const foundPreset = streamPresets.find(p => p.id === presetId);
      if (foundPreset) {
        setActivePreset(foundPreset);
        setBitrate(foundPreset.bitrate);
        setFps(foundPreset.fps);
        setResolution(foundPreset.resolution);
      }
    });

    socket.on('codec-updated', (newCodec: string) => {
      setCodec(newCodec);
    });

    socket.on('audio-source-updated', (source: string) => {
      setAudioSource(source);
    });

    socket.on('mtu-size-updated', (size: string) => {
      setMtuSize(size);
    });

    socket.on('volume-updated', (vol: number) => {
      setVolume(vol);
    });

    socket.on('button-pressed', (data: any) => {
      setLastKeyPressed(data.button);
      setKeyLatency(data.latency);
      setButtonPressedHistory(data.history);
    });

    socket.on('log-added', (newLog: DiagnosticLog) => {
      setLogs(prev => [newLog, ...prev]);
    });

    socket.on('speedtest-started', () => {
      setSpeedTestRunning(true);
      setSpeedTestProgress(0);
      setSpeedTestResult(null);
    });

    socket.on('speedtest-progress', (progress: number) => {
      setSpeedTestProgress(progress);
    });

    socket.on('speedtest-completed', (result: any) => {
      setSpeedTestResult(result);
      setSpeedTestRunning(false);
    });

    socket.on('diagnostics-completed', () => {
      setIsRefreshingLogs(false);
    });

    socket.on('scan-android-started', () => {
      setIsScanningAndroid(true);
      setScanMessage('Searching for Android devices on 192.168.1.* subnet...');
    });

    socket.on('scan-android-completed', () => {
      setIsScanningAndroid(false);
      setScanMessage('');
    });

    socket.on('scan-xbox-started', () => {
      setIsScanningXbox(true);
      setScanMessage('Listening for Xbox Series S client requests...');
    });

    socket.on('scan-xbox-completed', () => {
      setIsScanningXbox(false);
      setScanMessage('');
    });

    socket.on('pin-generated', (pin: string) => {
      setPinCode(pin);
      setIsGeneratingPin(false);
    });

    socket.on('metrics-update', (metrics: any) => {
      setLiveLatency(metrics.liveLatency);
      setPacketLoss(metrics.packetLoss);
    });

    return () => {
      socket.off('initial-state');
      socket.off('streaming-updated');
      socket.off('active-game-updated');
      socket.off('active-preset-updated');
      socket.off('codec-updated');
      socket.off('audio-source-updated');
      socket.off('mtu-size-updated');
      socket.off('volume-updated');
      socket.off('button-pressed');
      socket.off('log-added');
      socket.off('speedtest-started');
      socket.off('speedtest-progress');
      socket.off('speedtest-completed');
      socket.off('diagnostics-completed');
      socket.off('scan-android-started');
      socket.off('scan-android-completed');
      socket.off('scan-xbox-started');
      socket.off('scan-xbox-completed');
      socket.off('pin-generated');
      socket.off('metrics-update');
    };
  }, [socket]);

  // Apply Preset Values
  const handleApplyPreset = (preset: StreamPreset) => {
    if (isConnected) {
      emit('set-active-preset', preset.id);
    } else {
      setActivePreset(preset);
      setBitrate(preset.bitrate);
      setFps(preset.fps);
      setResolution(preset.resolution);
      addLog('info', `Applied Preset (Offline): "${preset.name}". Settings updated to ${preset.resolution} @ ${preset.fps} FPS.`);
    }
  };

  // Helper: Append diagnostic log
  const addLog = (type: 'info' | 'success' | 'warning' | 'error', message: string) => {
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    setLogs(prev => [
      { timestamp: timeStr, type, message },
      ...prev
    ]);
  };

  // Simulate metric jitter
  useEffect(() => {
    const isAndroidConnected = devices.find(d => d.deviceType === 'android')?.connectionStatus === 'connected';
    if (!isStreaming || !isAndroidConnected) return;
    if (isConnected) return; // Managed by backend if online!

    const interval = setInterval(() => {
      setLiveLatency(Number((3.8 + Math.random() * 0.8).toFixed(1)));
      setLiveFps(fps + Math.floor(Math.random() * 3) - 1);
      setPacketLoss(Number((Math.random() * 0.015).toFixed(3)));
    }, 1500);
    return () => clearInterval(interval);
  }, [isStreaming, fps, devices, isConnected]);

  // Simulate pressing controller button in browser
  const simulateButtonPress = (btn: string) => {
    if (isConnected) {
      emit('button-press', btn);
    } else {
      setLastKeyPressed(btn);
      const pressLatency = Number((3.5 + Math.random() * 1.5).toFixed(1));
      setKeyLatency(pressLatency);
      setButtonPressedHistory(prev => [btn, ...prev.slice(0, 3)]);
      addLog('success', `Direct Controller Input Register (Offline): Button [${btn}] received in ${pressLatency}ms.`);
    }
  };

  // Toggle dynamic device connection status
  const toggleDeviceStatus = (id: string) => {
    emit('toggle-device', id);
  };

  // Generate a random PIN Code
  const handleGeneratePin = () => {
    setIsGeneratingPin(true);
    if (isConnected) {
      emit('generate-pin');
    } else {
      setTimeout(() => {
        const p1 = Math.floor(100 + Math.random() * 900);
        const p2 = Math.floor(100 + Math.random() * 900);
        setPinCode(`${p1} ${p2}`);
        setIsGeneratingPin(false);
        addLog('success', `Refreshed pairing token PIN (Offline) to [${p1} ${p2}]. Valid for 5 minutes.`);
      }, 800);
    }
  };

  // Speed test simulation sequence
  const runSpeedTest = () => {
    setSpeedTestRunning(true);
    setSpeedTestProgress(0);
    setSpeedTestResult(null);

    if (isConnected) {
      emit('run-speedtest');
    } else {
      const interval = setInterval(() => {
        setSpeedTestProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setSpeedTestResult({
              ping: Math.floor(3 + Math.random() * 2),
              download: Math.floor(190 + Math.random() * 180),
              upload: Math.floor(85 + Math.random() * 45),
              jitter: Math.floor(1 + Math.random() * 2),
              rating: 'Excellent',
              message: 'Your local WebRTC P2P signaling is perfectly clean. Stream bandwidth supports lossless 4K casting.'
            });
            setSpeedTestRunning(false);
            addLog('success', 'Local loopback network performance speedtest calibrated successfully (Offline).');
            return 100;
          }
          return prev + 10;
        });
      }, 180);
    }
  };

  // Scan Discovery Android
  const scanAndroid = () => {
    setIsScanningAndroid(true);
    setScanMessage('Searching for Android devices on 192.168.1.* subnet...');
    emit('scan-android');
  };

  // Scan Discovery Xbox
  const scanXbox = () => {
    setIsScanningXbox(true);
    setScanMessage('Listening for Xbox Series S client requests...');
    emit('scan-xbox');
  };

  // Diagnostics Trace Test
  const runDiagnostics = () => {
    setIsRefreshingLogs(true);
    if (isConnected) {
      emit('run-diagnostics');
    } else {
      addLog('info', 'Initiating full GameBridge connection diagnostics trace (Offline)...');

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
        setIsRefreshingLogs(false);
      }, 1600);
    }
  };

  // Notifications Helpers
  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const isAndroidConnected = isSessionActive || Boolean(session.android) || devices.some(d => d.deviceType === 'android' && d.connectionStatus === 'connected');
  const isXboxConnected = isSessionActive || Boolean(session.viewer) || devices.some(d => d.deviceType === 'xbox' && d.connectionStatus === 'connected');

  // Sidebar Items
  const sidebarItems = [
    { id: 'home', label: 'Home', icon: Activity, desc: 'Session overview' },
    { id: 'devices', label: 'Devices', icon: Smartphone, desc: 'Manage connections' },
    { id: 'streaming', label: 'Streaming', icon: Tv, desc: 'Live video & games' },
    { id: 'controller', label: 'Controller', icon: Gamepad2, desc: 'Configure mapping' },
    { id: 'logs', label: 'Logs', icon: Terminal, desc: 'Network diagnostics' },
    { id: 'settings', label: 'Settings', icon: Sliders, desc: 'Encoder options' },
  ];

  return (
    <div className={`min-h-screen flex flex-col md:flex-row transition-colors duration-300 ${
      isLightTheme ? 'bg-[#F3F4F6] text-slate-800' : 'bg-[#0A0A0B] text-slate-200'
    }`}>
      
      {/* ----------------- SIDEBAR ----------------- */}
      <aside className={`w-full md:w-64 flex-shrink-0 border-b md:border-b-0 md:border-r flex flex-col justify-between ${
        isLightTheme ? 'bg-white border-slate-200' : 'bg-[#0E0E10] border-white/5'
      }`}>
        <div>
          {/* Sidebar Brand Header */}
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <Link id="sidebar-logo" to="/" className="flex items-center gap-2 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-green-400 to-green-600 text-black shadow-md transition-transform group-hover:scale-105">
                <Gamepad2 className="h-5 w-5 stroke-[2.5]" />
              </div>
              <span className={`font-sans text-lg font-bold tracking-tight transition-colors ${
                isLightTheme ? 'text-slate-900 group-hover:text-green-600' : 'text-white group-hover:text-green-400'
              }`}>
                Game<span className="text-green-500">Bridge</span>
              </span>
            </Link>
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-green-500/10 text-green-400 font-semibold border border-green-500/20">
              Host
            </span>
          </div>

          {/* Quick status indicator */}
          <div className="px-6 py-3 border-b border-white/5 flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
            </span>
            <span className={`text-xs font-mono tracking-wide ${isLightTheme ? 'text-slate-600' : 'text-slate-400'}`}>
              WEBRTC ENGINE: <span className="text-green-500 font-semibold uppercase">Active</span>
            </span>
          </div>

          {/* Sidebar Menu Items */}
          <nav className="p-4 space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`sidebar-tab-${item.id}`}
                  onClick={() => {
                    setActiveTab(item.id);
                    setShowNotifications(false);
                    setShowProfile(false);
                  }}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-left text-xs font-semibold tracking-wide transition-all duration-150 cursor-pointer ${
                    isActive
                      ? isLightTheme
                        ? 'bg-green-50 text-green-700 shadow-sm border border-green-200/50'
                        : 'bg-green-500/10 text-green-400 border border-green-500/20'
                      : isLightTheme
                        ? 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'
                  }`}
                >
                  <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-green-500' : 'text-slate-400'}`} />
                  <div>
                    <div className="font-bold">{item.label}</div>
                    <div className={`text-[10px] font-normal leading-none mt-0.5 ${
                      isActive ? 'text-green-500/80' : 'text-slate-500'
                    }`}>
                      {item.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Bottom HUD */}
        <div className={`p-4 border-t ${isLightTheme ? 'border-slate-100 bg-slate-50/50' : 'border-white/5 bg-black/20'}`}>
          <div className="p-3 rounded-xl bg-[#0A0A0B]/30 border border-white/5 flex items-center justify-between">
            <div>
              <span className="block text-[9px] uppercase font-mono text-slate-500">Local Peer Latency</span>
              <span className="text-sm font-bold font-mono text-green-400">
                {isAndroidConnected ? `${liveLatency} ms` : 'Offline'}
              </span>
            </div>
            <div className="text-right">
              <span className="block text-[9px] uppercase font-mono text-slate-500">Loss Rating</span>
              <span className="text-xs font-bold font-mono text-green-400">
                {isAndroidConnected ? `${packetLoss}%` : '—'}
              </span>
            </div>
          </div>
          <div className="text-center text-[10px] font-mono text-slate-500 mt-3">
            GameBridge Controller Node v1.2.0
          </div>
        </div>
      </aside>

      {/* ----------------- MAIN AREA CONTENT WRAPPER ----------------- */}
      <div className="flex-grow flex flex-col min-w-0">
        
        {/* ----------------- TOP NAVIGATION BAR ----------------- */}
        <header className={`h-16 border-b px-6 flex items-center justify-between relative z-30 ${
          isLightTheme ? 'bg-white border-slate-200' : 'bg-[#0E0E10] border-white/5'
        }`}>
          {/* Left: Tab Title & Breadcrumbs */}
          <div className="flex items-center gap-3">
            <span className={`text-sm font-mono tracking-wider uppercase px-2 py-0.5 rounded ${
              isLightTheme ? 'bg-slate-100 text-slate-600 font-semibold' : 'bg-white/5 text-slate-400 font-medium'
            }`}>
              {activeTab}
            </span>
            <span className="text-slate-500">/</span>
            <h2 className="text-sm font-extrabold tracking-tight text-white uppercase font-sans">
              {activeTab === 'home' && 'Live Workspace Overview'}
              {activeTab === 'devices' && 'P2P Link Pairing Station'}
              {activeTab === 'streaming' && 'Casting Viewer & Tuner'}
              {activeTab === 'controller' && 'Direct Input Mapping HUD'}
              {activeTab === 'logs' && 'Signaling Diagnostics Console'}
              {activeTab === 'settings' && 'Advanced Hardware Encoders'}
            </h2>
          </div>

          {/* Right Action Icons: Profile, Notifications, Theme */}
          <div className="flex items-center gap-2 relative">
            
            {/* Action: Theme Toggle */}
            <button
              id="top-nav-theme-toggle"
              onClick={() => setIsLightTheme(!isLightTheme)}
              title="Toggle visual style"
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                isLightTheme ? 'hover:bg-slate-100 text-slate-600' : 'hover:bg-white/5 text-slate-400'
              }`}
            >
              {isLightTheme ? (
                <Moon className="h-4.5 w-4.5 fill-current text-slate-600" />
              ) : (
                <Sun className="h-4.5 w-4.5 text-yellow-400 fill-current" />
              )}
            </button>

            {/* Action: Notifications Dropdown Trigger */}
            <div className="relative">
              <button
                id="top-nav-notifications-btn"
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowProfile(false);
                }}
                className={`p-2 rounded-xl transition-colors relative cursor-pointer ${
                  isLightTheme ? 'hover:bg-slate-100 text-slate-600' : 'hover:bg-white/5 text-slate-400'
                }`}
              >
                <Bell className="h-4.5 w-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 h-3.5 w-3.5 bg-red-500 text-white rounded-full text-[8px] font-bold flex items-center justify-center ring-2 ring-[#0E0E10]">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Tray Popover */}
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className={`absolute right-0 mt-2 w-80 rounded-2xl shadow-2xl border p-4 space-y-3 z-40 ${
                      isLightTheme ? 'bg-white border-slate-200 text-slate-800' : 'bg-[#121214] border-white/10 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between border-b pb-2 border-white/5">
                      <span className="text-xs font-bold uppercase tracking-wider">System Alerts</span>
                      {unreadCount > 0 && (
                        <button 
                          onClick={markAllNotificationsAsRead}
                          className="text-[10px] text-green-500 hover:text-green-400 cursor-pointer font-bold"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-slate-500 italic text-center py-6">No recent notifications.</p>
                      ) : (
                        notifications.map((notif) => (
                          <div 
                            key={notif.id} 
                            className={`p-2.5 rounded-xl border flex items-start gap-2.5 text-xs relative ${
                              notif.read ? 'bg-black/10 border-white/5 opacity-60' : 'bg-green-500/5 border-green-500/10'
                            }`}
                          >
                            <span className="mt-0.5 shrink-0">
                              {notif.type === 'success' && <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />}
                              {notif.type === 'warning' && <AlertTriangle className="h-3.5 w-3.5 text-yellow-500" />}
                              {notif.type === 'info' && <Info className="h-3.5 w-3.5 text-blue-400" />}
                            </span>
                            <div className="space-y-0.5 flex-grow pr-3">
                              <p className="leading-tight font-semibold">{notif.text}</p>
                              <span className="text-[9px] text-slate-500 font-mono block">{notif.time}</span>
                            </div>
                            <button 
                              onClick={() => removeNotification(notif.id)}
                              className="text-slate-500 hover:text-red-400 absolute top-2 right-2 text-[10px]"
                            >
                              ×
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Action: User Profile Dropdown Trigger */}
            <div className="relative">
              <button
                id="top-nav-profile-btn"
                onClick={() => {
                  setShowProfile(!showProfile);
                  setShowNotifications(false);
                }}
                className={`p-1.5 rounded-xl transition-all flex items-center gap-2 border cursor-pointer ${
                  isLightTheme 
                    ? 'hover:bg-slate-100 border-slate-200 bg-slate-50' 
                    : 'hover:bg-white/5 border-white/5 bg-[#161619]'
                }`}
              >
                <div className="h-7 w-7 rounded-lg bg-green-500 text-black font-extrabold text-xs flex items-center justify-center shadow-md">
                  AB
                </div>
                <div className="hidden sm:block text-left text-xs pr-1">
                  <div className={`font-bold font-mono tracking-tight leading-none ${isLightTheme ? 'text-slate-900' : 'text-white'}`}>
                    ansh_host
                  </div>
                  <span className="text-[9px] text-green-500 font-mono font-semibold">ONLINE</span>
                </div>
              </button>

              {/* User Profile Popover */}
              <AnimatePresence>
                {showProfile && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className={`absolute right-0 mt-2 w-64 rounded-2xl shadow-2xl border p-4.5 space-y-3.5 z-40 ${
                      isLightTheme ? 'bg-white border-slate-200 text-slate-800' : 'bg-[#121214] border-white/10 text-slate-200'
                    }`}
                  >
                    <div className="border-b pb-2.5 border-white/5 text-xs">
                      <span className="block text-[9px] uppercase font-mono text-slate-500">Active Host Email</span>
                      <span className="font-bold font-mono text-green-500">anshbhammarkar1@gmail.com</span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between font-mono">
                        <span className="text-slate-500">Signaling IP:</span>
                        <span className="font-semibold text-slate-400">192.168.1.144</span>
                      </div>
                      <div className="flex justify-between font-mono">
                        <span className="text-slate-500">Port Assigned:</span>
                        <span className="font-semibold text-slate-400">3000 (Proxy)</span>
                      </div>
                      <div className="flex justify-between font-mono">
                        <span className="text-slate-500">Active Link:</span>
                        <span className="font-semibold text-green-400 uppercase">Xbox Direct</span>
                      </div>
                    </div>

                    <div className="border-t pt-2.5 border-white/5">
                      <button 
                        onClick={() => {
                          setIsStreaming(false);
                          addLog('warning', 'User requested full stream system reset.');
                          setShowProfile(false);
                        }}
                        className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold transition-all cursor-pointer"
                      >
                        <span>Reset Stream</span>
                        <LogOut className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>
        </header>

        {/* ----------------- MAIN VIEW CONTENT BODY ----------------- */}
        <main className="flex-grow overflow-y-auto p-6 md:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="space-y-8"
            >
              
              {/* ==================== VIEW 1: HOME (OVERVIEW) ==================== */}
              {activeTab === 'home' && (
                <div className="space-y-8">
                  {/* Summary Banner */}
                  <div className={`p-6 rounded-3xl border flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative overflow-hidden ${
                    isLightTheme ? 'bg-white border-slate-200' : 'bg-[#121214] border-white/5'
                  }`}>
                    {/* Background decorations */}
                    <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-green-500/5 to-transparent pointer-events-none" />
                    
                    <div className="space-y-1.5 max-w-xl z-10">
                      <h3 className="text-lg font-black tracking-tight text-white font-sans uppercase">
                        GameBridge Cast Station Hub
                      </h3>
                      <p className={`text-xs leading-relaxed ${isLightTheme ? 'text-slate-600' : 'text-slate-400'}`}>
                        Casting direct P2P video stream from Android phone to Xbox Edge WebRTC browser. Sub-5ms input registration latency and DTS audio pipeline active.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3.5 z-10 shrink-0">
                      <button
                        id="overview-quick-stream-btn"
                        onClick={() => setIsStreaming(!isStreaming)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow cursor-pointer ${
                          isStreaming
                            ? 'bg-red-500 hover:bg-red-400 text-white'
                            : 'bg-green-500 hover:bg-green-400 text-black font-extrabold'
                        }`}
                      >
                        {isStreaming ? (
                          <>
                            <Pause className="h-4 w-4 fill-current" />
                            <span>Stop Stream</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4 fill-current" />
                            <span>Start Streaming</span>
                          </>
                        )}
                      </button>

                      <button
                        id="overview-quick-speedtest-btn"
                        onClick={() => {
                          setActiveTab('devices');
                          setTimeout(() => runSpeedTest(), 100);
                        }}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                          isLightTheme 
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200' 
                            : 'bg-white/5 hover:bg-white/10 text-white border-white/5'
                        }`}
                      >
                        <RefreshCw className="h-4 w-4" />
                        <span>Calibrate Speed</span>
                      </button>
                    </div>
                  </div>

                  {/* 4 Core Main Area Cards requested */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    
                    {/* CARD 1: Session Overview & Discovered Devices (Grid column span 6) */}
                    <div className={`lg:col-span-6 p-5 rounded-2xl border space-y-4 ${
                      isLightTheme ? 'bg-white border-slate-200' : 'bg-[#121214] border-white/5'
                    }`}>
                      <div className="flex items-center justify-between pb-2 border-b border-white/5">
                        <h4 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-green-500">
                          <Smartphone className="h-4.5 w-4.5" />
                          <span>Session Overview</span>
                        </h4>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold font-mono tracking-wider uppercase ${
                          isSessionActive ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {isSessionActive ? 'CONNECTED' : 'WAITING FOR DEVICE'}
                        </span>
                      </div>

                      {/* Viewer & Android Info */}
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="p-3 rounded-xl bg-black/20 border border-white/5 space-y-1">
                          <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                            <Tv className="h-3.5 w-3.5 text-slate-400" />
                            <span>Viewer</span>
                          </div>
                          <p className="font-semibold text-slate-200 truncate">
                            {session.viewer?.deviceName || session.viewer?.userAgent || session.viewer?.id || (isSessionActive ? 'Active Viewer' : 'No Viewer')}
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-black/20 border border-white/5 space-y-1">
                          <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                            <Smartphone className="h-3.5 w-3.5 text-slate-400" />
                            <span>Android</span>
                          </div>
                          <p className="font-semibold text-slate-200 truncate">
                            {session.android?.deviceName || session.android?.id || (isSessionActive ? 'Active Android' : 'No Android')}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3 pt-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Discovered Devices</span>
                          <button
                            id="home-manage-devices-btn"
                            onClick={() => setActiveTab('devices')}
                            className="text-[10px] text-slate-500 hover:text-green-400 font-bold flex items-center gap-1 transition-colors"
                          >
                            <span>Manage Hub</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>

                        {devices.length === 0 ? (
                          <div className="text-center py-4 text-slate-500 font-mono text-xs">
                            No devices detected.
                          </div>
                        ) : (
                          <AnimatePresence initial={false}>
                            {devices.map((device) => {
                              const isDevConnected = device.connectionStatus === 'connected';

                              return (
                                <motion.div 
                                  key={device.deviceId} 
                                  initial={{ opacity: 0, y: 8, height: 0 }}
                                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                                  exit={{ opacity: 0, scale: 0.95, height: 0, transition: { duration: 0.25 } }}
                                  className={`p-3 rounded-xl border flex items-center justify-between transition-all overflow-hidden ${
                                    isDevConnected 
                                      ? 'bg-green-500/5 border-green-500/10' 
                                      : 'bg-black/10 border-white/5 opacity-60'
                                  }`}
                                >
                                  <div className="flex items-center gap-3">
                                    <span className={`p-2 rounded-lg ${
                                      isDevConnected ? 'bg-green-500/10 text-green-400' : 'bg-slate-800 text-slate-500'
                                    }`}>
                                      {device.deviceType === 'android' ? <Smartphone className="h-4 w-4" /> : <Tv className="h-4 w-4" />}
                                    </span>
                                    <div>
                                      <h5 className="text-xs font-bold">{device.deviceName}</h5>
                                      <span className="block text-[10px] font-mono text-slate-500 mt-0.5">
                                        IP: {device.ipAddress || 'Not Assigned'} • Latency: {isDevConnected ? `${device.latency || 4}ms` : 'Offline'}
                                      </span>
                                    </div>
                                  </div>

                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold font-mono ${
                                    isDevConnected ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-white/5 text-slate-400'
                                  }`}>
                                    {isDevConnected ? 'CONNECTED' : 'DISCONNECTED'}
                                  </span>
                                </motion.div>
                              );
                            })}
                          </AnimatePresence>
                        )}
                      </div>
                    </div>

                    {/* CARD 2: Streaming Status (Grid column span 6) */}
                    <div className={`lg:col-span-6 p-5 rounded-2xl border space-y-4 ${
                      isLightTheme ? 'bg-white border-slate-200' : 'bg-[#121214] border-white/5'
                    }`}>
                      <div className="flex items-center justify-between pb-2 border-b border-white/5">
                        <h4 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-green-500">
                          <Tv className="h-4.5 w-4.5" />
                          <span>Streaming Status</span>
                        </h4>
                        <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                          isStreaming && isAndroidConnected ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                        }`}>
                          {isStreaming && isAndroidConnected ? 'LIVE FEED' : 'PAUSED'}
                        </span>
                      </div>

                      {/* Video Player Mini Visual Frame */}
                      <div className="rounded-xl overflow-hidden border border-white/5 bg-black relative aspect-[16/8] flex items-center justify-center">
                        {isStreaming && isAndroidConnected ? (
                          <div className="absolute inset-0 flex flex-col justify-between p-3.5 bg-gradient-to-b from-black/40 via-transparent to-black/80">
                            {/* Top info overlay */}
                            <div className="flex justify-between items-center text-[10px] font-mono text-slate-200">
                              <span className="flex items-center gap-1.5 bg-black/80 px-2 py-0.5 rounded border border-white/5">
                                <span className="h-1.5 w-1.5 bg-green-500 rounded-full animate-pulse" />
                                {resolution} @ {liveFps}Hz
                              </span>
                              <span className="bg-black/80 px-2 py-0.5 rounded border border-white/5">
                                Bitrate: {bitrate}M
                              </span>
                            </div>

                            {/* Center title game overlay */}
                            <div className="text-center">
                              <span className="text-4xl animate-bounce duration-1000 block">{activeGame.coverUrl}</span>
                              <h5 className="text-xs font-black tracking-wider text-white uppercase mt-1 drop-shadow-md">
                                {activeGame.title}
                              </h5>
                            </div>

                            {/* Bottom status link */}
                            <div className="flex justify-between items-center text-[9px] font-mono text-slate-400">
                              <span>Codec: {codec.toUpperCase()}</span>
                              <button
                                id="home-open-player-btn"
                                onClick={() => setActiveTab('streaming')}
                                className="text-green-400 hover:underline font-bold flex items-center gap-0.5"
                              >
                                <span>Open Viewer</span>
                                <ExternalLink className="h-2.5 w-2.5" />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center p-4 space-y-2">
                            <Pause className="h-6 w-6 text-slate-500 mx-auto" />
                            <div>
                              <p className="text-xs font-bold text-white">Stream Pipeline Inactive</p>
                              <p className="text-[10px] text-slate-400 max-w-xs mt-0.5">
                                {!isAndroidConnected ? 'Please re-connect your Android device to initialize.' : 'Start mirroring on the Streaming tab.'}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* CARD 3: Connection Quality (Grid column span 12) */}
                    <div className={`lg:col-span-12 p-5 rounded-2xl border space-y-5 ${
                      isLightTheme ? 'bg-white border-slate-200' : 'bg-[#121214] border-white/5'
                    }`}>
                      <div className="flex items-center justify-between pb-2 border-b border-white/5">
                        <h4 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-green-500">
                          <Activity className="h-4.5 w-4.5" />
                          <span>WebRTC Connection Quality Calibration</span>
                        </h4>
                        {speedTestResult && (
                          <span className="text-xs font-bold text-green-400 font-mono">
                            Rating: {speedTestResult.rating} Link Quality
                          </span>
                        )}
                      </div>

                      {/* Quality stats row */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className={`p-4 rounded-xl border ${isLightTheme ? 'bg-slate-50 border-slate-200' : 'bg-black/30 border-white/5'}`}>
                          <span className="block text-[10px] font-mono uppercase text-slate-500">Avg Jitter</span>
                          <span className="text-lg font-black tracking-tight text-white font-mono block mt-1">
                            {speedTestResult ? `${speedTestResult.jitter} ms` : '—'}
                          </span>
                          <span className="text-[9px] text-green-500 font-bold block mt-1">✓ Stable correlation</span>
                        </div>

                        <div className={`p-4 rounded-xl border ${isLightTheme ? 'bg-slate-50 border-slate-200' : 'bg-black/30 border-white/5'}`}>
                          <span className="block text-[10px] font-mono uppercase text-slate-500">Ping Delay</span>
                          <span className="text-lg font-black tracking-tight text-white font-mono block mt-1">
                            {speedTestResult ? `${speedTestResult.ping} ms` : '—'}
                          </span>
                          <span className="text-[9px] text-green-500 font-bold block mt-1">✓ Sub-5ms certified</span>
                        </div>

                        <div className={`p-4 rounded-xl border ${isLightTheme ? 'bg-slate-50 border-slate-200' : 'bg-black/30 border-white/5'}`}>
                          <span className="block text-[10px] font-mono uppercase text-slate-500">Bitrate Bandwidth</span>
                          <span className="text-lg font-black tracking-tight text-white font-mono block mt-1">
                            {speedTestResult ? `${speedTestResult.download} Mbps` : '—'}
                          </span>
                          <span className="text-[9px] text-slate-500 font-mono block mt-1">Max capacity ready</span>
                        </div>

                        <div className={`p-4 rounded-xl border ${isLightTheme ? 'bg-slate-50 border-slate-200' : 'bg-black/30 border-white/5'}`}>
                          <span className="block text-[10px] font-mono uppercase text-slate-500">Loss Ratio</span>
                          <span className="text-lg font-black tracking-tight text-white font-mono block mt-1">
                            {isAndroidConnected ? `${packetLoss}%` : '—'}
                          </span>
                          <span className="text-[9px] text-green-500 font-bold block mt-1">✓ Zero Frame loss</span>
                        </div>
                      </div>

                      {speedTestResult && (
                        <div className="p-3.5 rounded-xl bg-green-500/5 border border-green-500/10 flex items-start gap-3 text-xs leading-normal">
                          <CheckCircle2 className="h-4.5 w-4.5 text-green-500 shrink-0 mt-0.5" />
                          <p className="text-slate-400">
                            {speedTestResult.message} Running MTU payload is optimized at {mtuSize} bytes over local 192.168.* link.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* CARD 4: Recent Sessions (Grid column span 12) */}
                    <div className={`lg:col-span-12 p-5 rounded-2xl border space-y-4 ${
                      isLightTheme ? 'bg-white border-slate-200' : 'bg-[#121214] border-white/5'
                    }`}>
                      <div className="flex items-center justify-between pb-2 border-b border-white/5">
                        <h4 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-green-500">
                          <Activity className="h-4.5 w-4.5" />
                          <span>Recent Casting Sessions</span>
                        </h4>
                        <span className="text-[10px] text-slate-500 font-mono">
                          Historical Handshake Logs
                        </span>
                      </div>

                      {/* Session table */}
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-white/5 text-slate-500 font-mono text-[10px] uppercase">
                              <th className="py-3 px-2">Game Title</th>
                              <th className="py-3 px-2">Device Node</th>
                              <th className="py-3 px-2">Date / Time</th>
                              <th className="py-3 px-2">Session duration</th>
                              <th className="py-3 px-2 text-right">Avg Latency</th>
                              <th className="py-3 px-2 text-right">Data Exchanged</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5 font-medium">
                            {recentSessions.map((session) => (
                              <tr key={session.id} className="hover:bg-white/5 transition-colors">
                                <td className="py-3.5 px-2 font-bold text-white flex items-center gap-2">
                                  <span>🎮</span>
                                  <span>{session.game}</span>
                                </td>
                                <td className="py-3.5 px-2 text-slate-400 font-mono">{session.device}</td>
                                <td className="py-3.5 px-2 text-slate-500">{session.date}</td>
                                <td className="py-3.5 px-2 text-slate-400 font-mono">{session.duration}</td>
                                <td className="py-3.5 px-2 text-right text-green-400 font-mono font-bold">{session.latency}</td>
                                <td className="py-3.5 px-2 text-right text-slate-400 font-mono">{session.data}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* ==================== VIEW 2: DEVICES (CONNECTION HUB) ==================== */}
              {activeTab === 'devices' && (
                <div className="space-y-8">
                  {/* Two columns layout */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    
                    {/* Left Column (pairing codes and scanner) */}
                    <div className="lg:col-span-7 space-y-6">
                      
                      {/* Interactive PIN generator */}
                      <div className={`p-6 rounded-2xl border space-y-4 ${
                        isLightTheme ? 'bg-white border-slate-200' : 'bg-[#121214] border-white/5'
                      }`}>
                        <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                          <ShieldCheck className="h-5 w-5 text-green-500" />
                          <h4 className="text-sm font-bold text-white">Xbox Direct Authentication Link</h4>
                        </div>
                        <p className={`text-xs ${isLightTheme ? 'text-slate-600' : 'text-slate-400'}`}>
                          Generate a secure GameBridge verification pin on your host computer, then input this code on your mobile client to authorize direct WebRTC streaming.
                        </p>

                        <div className="flex items-center gap-6 py-3">
                          <div className={`px-6 py-3 rounded-2xl font-mono text-2xl font-black tracking-widest text-green-400 text-center border ${
                            isLightTheme ? 'bg-slate-100 border-slate-200' : 'bg-[#0A0A0B] border-white/5'
                          }`}>
                            {pinCode}
                          </div>
                          <button
                            id="devices-refresh-pin-btn"
                            onClick={handleGeneratePin}
                            disabled={isGeneratingPin}
                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-500 hover:bg-green-400 text-black text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                          >
                            <RefreshCw className={`h-4 w-4 ${isGeneratingPin ? 'animate-spin' : ''}`} />
                            <span>{isGeneratingPin ? 'Generating...' : 'Refresh Token'}</span>
                          </button>
                        </div>
                        <span className="block text-[10px] text-slate-500 font-mono">
                          Expires in 4m 52s • Access protocol secured with AES-256 peer protection.
                        </span>
                      </div>

                      {/* Local Scan Discovery */}
                      <div className={`p-6 rounded-2xl border space-y-4 ${
                        isLightTheme ? 'bg-white border-slate-200' : 'bg-[#121214] border-white/5'
                      }`}>
                        <div className="flex items-center justify-between pb-2 border-b border-white/5">
                          <h4 className="text-sm font-bold text-white flex items-center gap-2">
                            <Wifi className="h-5 w-5 text-green-500" />
                            <span>Intranet Broadcast Scanning</span>
                          </h4>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <button
                            id="discover-android-btn"
                            onClick={scanAndroid}
                            disabled={isScanningAndroid}
                            className={`p-4 rounded-xl border text-left space-y-2 cursor-pointer transition-all ${
                              isScanningAndroid 
                                ? 'bg-green-500/5 border-green-500/40' 
                                : 'bg-[#0A0A0B]/40 hover:bg-white/5 border-white/5'
                            }`}
                          >
                            <Smartphone className="h-5 w-5 text-green-500" />
                            <h5 className="text-xs font-bold text-white">Discover Android Handsets</h5>
                            <p className="text-[10px] text-slate-500 leading-normal">
                              Broadcast UDP handshakes to find GameBridge touch app clients.
                            </p>
                          </button>

                          <button
                            id="discover-xbox-btn"
                            onClick={scanXbox}
                            disabled={isScanningXbox}
                            className={`p-4 rounded-xl border text-left space-y-2 cursor-pointer transition-all ${
                              isScanningXbox 
                                ? 'bg-green-500/5 border-green-500/40' 
                                : 'bg-[#0A0A0B]/40 hover:bg-white/5 border-white/5'
                            }`}
                          >
                            <Tv className="h-5 w-5 text-green-500" />
                            <h5 className="text-xs font-bold text-white">Discover Xbox Series S/X</h5>
                            <p className="text-[10px] text-slate-500 leading-normal">
                              Listen for Edge browser client connections on port 3000.
                            </p>
                          </button>
                        </div>

                        {scanMessage && (
                          <div className="p-3 bg-green-500/5 border border-green-500/10 text-xs font-mono text-green-400 rounded-xl flex items-center gap-2">
                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                            <span>{scanMessage}</span>
                          </div>
                        )}
                      </div>

                    </div>

                    {/* Right Column (Calibration and Speed tests) */}
                    <div className="lg:col-span-5 space-y-6">
                      
                      {/* Network Speed Test Simulator */}
                      <div className={`p-6 rounded-2xl border space-y-4 ${
                        isLightTheme ? 'bg-white border-slate-200' : 'bg-[#121214] border-white/5'
                      }`}>
                        <div className="flex items-center justify-between pb-2 border-b border-white/5">
                          <h4 className="text-sm font-bold text-white flex items-center gap-2">
                            <Activity className="h-5 w-5 text-green-500" />
                            <span>Local Link Calibration</span>
                          </h4>
                          <button
                            id="run-speedtest-direct-btn"
                            onClick={runSpeedTest}
                            disabled={speedTestRunning}
                            className="text-[11px] text-green-400 font-bold hover:underline cursor-pointer disabled:opacity-50"
                          >
                            {speedTestRunning ? 'Calibrating...' : 'Trigger Trace'}
                          </button>
                        </div>

                        {speedTestRunning ? (
                          <div className="space-y-3 py-4">
                            <div className="flex justify-between text-xs font-mono">
                              <span className="text-slate-400">Verifying link candidate parameters...</span>
                              <span className="text-green-400 font-bold">{speedTestProgress}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-[#0A0A0B] rounded-full overflow-hidden border border-white/5">
                              <div 
                                className="h-full bg-green-500 transition-all duration-300"
                                style={{ width: `${speedTestProgress}%` }}
                              />
                            </div>
                          </div>
                        ) : speedTestResult ? (
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-3 text-center">
                              <div className={`p-3 rounded-xl border ${isLightTheme ? 'bg-slate-50 border-slate-200' : 'bg-black/30 border-white/5'}`}>
                                <span className="block text-[9px] uppercase font-mono text-slate-500">Latency</span>
                                <span className="text-lg font-black font-mono text-green-400">{speedTestResult.ping} ms</span>
                              </div>
                              <div className={`p-3 rounded-xl border ${isLightTheme ? 'bg-slate-50 border-slate-200' : 'bg-black/30 border-white/5'}`}>
                                <span className="block text-[9px] uppercase font-mono text-slate-500">Jitter</span>
                                <span className="text-lg font-black font-mono text-green-400">{speedTestResult.jitter} ms</span>
                              </div>
                              <div className={`p-3 rounded-xl border ${isLightTheme ? 'bg-slate-50 border-slate-200' : 'bg-black/30 border-white/5'}`}>
                                <span className="block text-[9px] uppercase font-mono text-slate-500">Download</span>
                                <span className="text-sm font-black font-mono text-slate-300">{speedTestResult.download} Mbps</span>
                              </div>
                              <div className={`p-3 rounded-xl border ${isLightTheme ? 'bg-slate-50 border-slate-200' : 'bg-black/30 border-white/5'}`}>
                                <span className="block text-[9px] uppercase font-mono text-slate-500">Upload</span>
                                <span className="text-sm font-black font-mono text-slate-300">{speedTestResult.upload} Mbps</span>
                              </div>
                            </div>

                            <div className="p-3 rounded-xl bg-green-500/5 border border-green-500/10 text-xs text-slate-400 leading-relaxed">
                              {speedTestResult.message}
                            </div>
                          </div>
                        ) : (
                          <div className="text-center py-6">
                            <p className="text-xs text-slate-500 italic">No calibrated link metrics. Trigger a speed trace above.</p>
                          </div>
                        )}
                      </div>

                      {/* Step by Step instructions guide */}
                      <div className={`p-5 rounded-2xl border space-y-3.5 ${
                        isLightTheme ? 'bg-white border-slate-200' : 'bg-[#121214] border-white/5'
                      }`}>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Quick Pairing Manual</h4>
                        
                        <div className="space-y-3 text-xs leading-normal">
                          <div className="flex gap-2.5">
                            <span className="h-5 w-5 rounded-full bg-green-500/15 text-green-500 text-[10px] font-bold flex items-center justify-center shrink-0">1</span>
                            <p className="text-slate-400">Join both your devices on the exact same <b>5GHz local network node</b>.</p>
                          </div>
                          <div className="flex gap-2.5">
                            <span className="h-5 w-5 rounded-full bg-green-500/15 text-green-500 text-[10px] font-bold flex items-center justify-center shrink-0">2</span>
                            <p className="text-slate-400">Visit <code>http://192.168.1.144:3000</code> in Edge browser on your Xbox console.</p>
                          </div>
                          <div className="flex gap-2.5">
                            <span className="h-5 w-5 rounded-full bg-green-500/15 text-green-500 text-[10px] font-bold flex items-center justify-center shrink-0">3</span>
                            <p className="text-slate-400">Input the 6-digit AES code or scan the local QR on your Android phone.</p>
                          </div>
                        </div>
                      </div>

                    </div>

                  </div>
                </div>
              )}

              {/* ==================== VIEW 3: STREAMING (LIVE CASTER) ==================== */}
              {activeTab === 'streaming' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  
                  {/* Streaming viewport (7 columns) */}
                  <div className="lg:col-span-7 space-y-6">
                    
                    {/* Video Player */}
                    <div className="rounded-2xl border border-white/5 bg-[#121214] overflow-hidden shadow-2xl relative">
                      <div className="relative aspect-[16/9] bg-black flex items-center justify-center">
                        {isStreaming && isAndroidConnected ? (
                          <div className="absolute inset-0 flex flex-col justify-between p-4">
                            {/* Top info badge overlay */}
                            <div className="flex items-center justify-between z-10">
                              <div className="flex items-center gap-2 rounded-lg bg-black/85 border border-white/5 px-3 py-1 text-xs font-mono">
                                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                                <span className="text-slate-200">LIVE FEED</span>
                                <span className="text-slate-600">|</span>
                                <span className="text-green-400 font-semibold">{resolution} @ {liveFps}Hz</span>
                              </div>

                              <div className="flex items-center gap-2 rounded-lg bg-black/85 border border-white/5 px-3 py-1 text-xs font-mono text-slate-300">
                                <Zap className="h-3.5 w-3.5 text-green-400" />
                                <span>Latency: <span className="text-green-400 font-semibold">{liveLatency}ms</span></span>
                              </div>
                            </div>

                            {/* Center Active Game Simulation Overlay */}
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-6 text-center">
                              <span className="text-6xl mb-4 animate-pulse">{activeGame.coverUrl}</span>
                              <h2 className="text-xl sm:text-2xl font-extrabold text-white uppercase tracking-wider select-none font-sans drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
                                {activeGame.title}
                              </h2>
                              <p className="text-xs font-mono text-green-400 mt-2 bg-black/70 px-4 py-1.5 rounded-full border border-green-500/10">
                                {activePreset.name} Preset • Bitrate: {bitrate} Mbps • Packet Loss: {packetLoss}%
                              </p>
                            </div>

                            {/* Bottom info banner */}
                            <div className="flex items-center justify-between z-10 text-xs font-mono mt-auto bg-black/75 p-2 rounded-lg border border-white/5">
                              <span className="text-slate-500">Source: {devices.find(d => d.deviceType === 'android' && d.connectionStatus === 'connected')?.deviceName || 'Android Device'}</span>
                              <span className="text-green-400">Audio Cast: Enabled ({volume}%)</span>
                            </div>
                          </div>
                        ) : (
                          <div className="absolute inset-0 flex flex-col items-center justify-center text-center space-y-4 bg-[#0A0A0B] p-6">
                            <div className="p-4 rounded-full bg-[#121214] border border-white/5 text-slate-500">
                              <Pause className="h-10 w-10 fill-current" />
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-white">Stream Pipeline Paused</h3>
                              <p className="text-xs text-slate-400 max-w-sm mt-1">
                                {!isAndroidConnected ? 'Please pair and connect an active Android source device first.' : 'Your screen transmission is suspended. Re-activate stream above.'}
                              </p>
                            </div>
                            {isAndroidConnected && (
                              <button
                                id="streaming-start-inline-btn"
                                onClick={() => setIsStreaming(true)}
                                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                              >
                                Start Mirroring
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Performance adjustments sliders */}
                    <div className={`p-6 rounded-2xl border space-y-6 ${
                      isLightTheme ? 'bg-white border-slate-200' : 'bg-[#121214] border-white/5'
                    }`}>
                      <div className="flex items-center gap-2">
                        <Sliders className="h-5 w-5 text-green-500" />
                        <h3 className="text-base font-bold text-white">Real-Time Performance Tuning</h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        
                        {/* Bitrate */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-400">Stream Compression Bit-rate</span>
                            <span className="text-green-400 font-mono font-bold">{bitrate} Mbps</span>
                          </div>
                          <input
                            id="bitrate-range-slider"
                            type="range"
                            min="2"
                            max="30"
                            value={bitrate}
                            onChange={(e) => setBitrate(Number(e.target.value))}
                            className="w-full accent-green-500 bg-[#0A0A0B] h-1 rounded-lg cursor-pointer"
                          />
                          <div className="flex justify-between text-[10px] text-slate-600 font-mono">
                            <span>2 Mbps</span>
                            <span>30 Mbps (Ultra-HD Ready)</span>
                          </div>
                        </div>

                        {/* Volume audio */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-400">Audio Volume Mix</span>
                            <span className="text-green-400 font-mono font-bold">{volume}%</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Volume2 className="h-4 w-4 text-slate-500" />
                            <input
                              id="volume-range-slider"
                              type="range"
                              min="0"
                              max="100"
                              value={volume}
                              onChange={(e) => setVolume(Number(e.target.value))}
                              className="w-full accent-green-500 bg-[#0A0A0B] h-1 rounded-lg cursor-pointer"
                            />
                          </div>
                        </div>

                        {/* FPS */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-400">Frame-Rate Target</span>
                            <span className="text-green-400 font-mono font-bold">{fps} FPS</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            {[30, 60, 120].map((rate) => (
                              <button
                                key={rate}
                                onClick={() => setFps(rate)}
                                className={`py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                                  fps === rate
                                    ? 'bg-green-500 border-green-500 text-black'
                                    : 'bg-[#0A0A0B] border-white/5 text-slate-400 hover:text-white hover:bg-white/5'
                                }`}
                              >
                                {rate} FPS
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Resolution */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-400">Target Resolution</span>
                            <span className="text-green-400 font-mono font-bold">{resolution}</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            {['720p', '1080p', '1440p'].map((res) => (
                              <button
                                key={res}
                                onClick={() => setResolution(res as any)}
                                className={`py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                                  resolution === res
                                    ? 'bg-green-500 border-green-500 text-black'
                                    : 'bg-[#0A0A0B] border-white/5 text-slate-400 hover:text-white hover:bg-white/5'
                                }`}
                              >
                                {res}
                              </button>
                            ))}
                          </div>
                        </div>

                      </div>
                    </div>

                  </div>

                  {/* Sidebar column (5 columns) */}
                  <div className="lg:col-span-5 space-y-6">
                    
                    {/* Presets Card */}
                    <div className={`p-5 rounded-2xl border space-y-3.5 ${
                      isLightTheme ? 'bg-white border-slate-200' : 'bg-[#121214] border-white/5'
                    }`}>
                      <h4 className="text-sm font-bold text-white">Preset Compression Profiles</h4>
                      <div className="space-y-2.5">
                        {streamPresets.map((preset) => (
                          <button
                            key={preset.id}
                            onClick={() => handleApplyPreset(preset)}
                            className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                              activePreset.id === preset.id
                                ? 'bg-green-500/5 border-green-500/50'
                                : 'bg-[#0A0A0B] border-white/5 hover:bg-white/5'
                            }`}
                          >
                            <div>
                              <h5 className={`text-xs font-bold ${activePreset.id === preset.id ? 'text-green-400' : 'text-slate-200'}`}>
                                {preset.name}
                              </h5>
                              <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                                {preset.resolution} • {preset.fps} FPS • {preset.bitrate} Mbps
                              </p>
                            </div>
                            <span className="text-[10px] px-2.5 py-0.5 bg-[#0A0A0B] border border-white/5 rounded text-slate-400 font-mono uppercase">
                              {preset.latencyMode}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Game Select list */}
                    <div className={`p-5 rounded-2xl border space-y-3.5 ${
                      isLightTheme ? 'bg-white border-slate-200' : 'bg-[#121214] border-white/5'
                    }`}>
                      <h4 className="text-sm font-bold text-white">Android Game Select</h4>
                      <div className="grid grid-cols-1 gap-2 max-h-[280px] overflow-y-auto pr-1">
                        {games.map((g) => (
                          <div
                            key={g.id}
                            onClick={() => {
                              if (isConnected) {
                                emit('set-active-game', g.id);
                              } else {
                                setActiveGame(g);
                                addLog('info', `Active Android application correlation swapped to (Offline): "${g.title}".`);
                              }
                            }}
                            className={`p-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                              activeGame.id === g.id
                                ? 'bg-green-500/5 border-green-500'
                                : 'bg-[#0A0A0B] border-white/5 hover:bg-white/5'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span className="text-2xl">{g.coverUrl}</span>
                              <div>
                                <h5 className="text-xs font-semibold text-slate-200">{g.title}</h5>
                                <p className="text-[10px] text-slate-500">{g.genre}</p>
                              </div>
                            </div>
                            <div className="text-right flex items-center gap-2">
                              <span className="text-[9px] font-mono text-slate-500 bg-[#0A0A0B] px-1.5 py-0.5 rounded border border-white/5">
                                {g.recommendedFps} Hz
                              </span>
                              <ChevronRight className="h-4 w-4 text-slate-600" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>

                </div>
              )}

              {/* ==================== VIEW 4: CONTROLLER (INPUT HUD) ==================== */}
              {activeTab === 'controller' && (
                <div className="space-y-8">
                  {/* Explanation card */}
                  <div className={`p-6 rounded-2xl border space-y-4 ${
                    isLightTheme ? 'bg-white border-slate-200' : 'bg-[#121214] border-white/5'
                  }`}>
                    <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                      <Gamepad2 className="h-5 w-5 text-green-500" />
                      <h4 className="text-sm font-bold text-white">Xbox Controller Mapping Simulator</h4>
                    </div>
                    <p className={`text-xs ${isLightTheme ? 'text-slate-600' : 'text-slate-400'}`}>
                      GameBridge intercepts real Bluetooth or USB Controller inputs bound to Edge browser, then encapsulates and bridges them to Android virtual tactile controls. Click on the buttons below to trace input registration latency.
                    </p>

                    <div className="p-6 rounded-xl bg-black border border-white/5 space-y-5 text-center max-w-2xl mx-auto">
                      <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 block">Trigger Simulated Button Press</span>
                      
                      {/* Interactive Button Pad */}
                      <div className="grid grid-cols-4 gap-2.5 max-w-md mx-auto">
                        {['A', 'B', 'X', 'Y', 'LT', 'RT', 'LB', 'RB'].map((btn) => (
                          <button
                            key={btn}
                            onClick={() => simulateButtonPress(btn)}
                            className="px-4 py-3 bg-white/5 hover:bg-white/10 active:bg-green-500/10 border border-white/10 active:border-green-500 text-xs font-mono font-bold text-slate-200 rounded-xl transition-all cursor-pointer active:scale-95"
                          >
                            {btn}
                          </button>
                        ))}
                      </div>

                      {/* Displaying Live input metrics */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md mx-auto pt-4 text-left">
                        <div className="p-3 rounded-lg bg-[#121214] border border-white/5">
                          <span className="block text-[9px] uppercase font-mono text-slate-500">Last Registered Key</span>
                          <span className="text-base font-black font-mono text-green-400 mt-1 block">
                            {lastKeyPressed}
                          </span>
                        </div>

                        <div className="p-3 rounded-lg bg-[#121214] border border-white/5">
                          <span className="block text-[9px] uppercase font-mono text-slate-500">Host to Guest Loop Delay</span>
                          <span className="text-base font-black font-mono text-green-400 mt-1 block">
                            {keyLatency} ms
                          </span>
                        </div>
                      </div>

                      <div className="text-left max-w-md mx-auto space-y-2">
                        <span className="block text-[10px] uppercase font-mono text-slate-500 font-bold">Registration Log History</span>
                        <div className="flex gap-2 text-xs font-mono">
                          {buttonPressedHistory.map((key, i) => (
                            <span key={i} className="px-2 py-1 bg-[#121214] border border-white/5 rounded-lg text-slate-400">
                              {key}
                            </span>
                          ))}
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              )}

              {/* ==================== VIEW 5: LOGS (DIAGNOSTICS) ==================== */}
              {activeTab === 'logs' && (
                <div className={`p-6 rounded-2xl border space-y-4 ${
                  isLightTheme ? 'bg-white border-slate-200' : 'bg-[#121214] border-white/5'
                }`}>
                  <div className="flex items-center justify-between pb-2 border-b border-white/5">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Terminal className="h-5 w-5 text-green-500" />
                      <span>ICE Candidate & Signaling Tracer</span>
                    </h4>
                    
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setLogs([])}
                        className="text-[11px] text-slate-500 hover:text-white cursor-pointer font-bold"
                      >
                        Clear console
                      </button>
                      <span className="text-slate-700">|</span>
                      <button
                        onClick={runDiagnostics}
                        disabled={isRefreshingLogs}
                        className="text-[11px] text-green-400 hover:underline cursor-pointer disabled:opacity-50 font-bold"
                      >
                        {isRefreshingLogs ? 'Tracing...' : 'Run Diagnostics'}
                      </button>
                    </div>
                  </div>

                  <p className={`text-xs ${isLightTheme ? 'text-slate-600' : 'text-slate-400'}`}>
                    Monitor real-time network parameters including SDP Offer handshakes, local ICE candidate resolutions, DTLS handshakes, and video pipeline packet streams.
                  </p>

                  {/* Terminal console */}
                  <div className="rounded-xl bg-black border border-white/5 p-4.5 font-mono text-xs space-y-2 h-96 overflow-y-auto text-slate-300">
                    {logs.length === 0 ? (
                      <p className="text-slate-600 italic text-center py-20">No active network traces. Click "Run Diagnostics" to check WebRTC link status.</p>
                    ) : (
                      logs.map((log, index) => (
                        <div key={index} className="flex items-start gap-2.5 leading-relaxed">
                          <span className="text-slate-600 shrink-0">[{log.timestamp}]</span>
                          <span className={`${
                            log.type === 'success' ? 'text-green-400' :
                            log.type === 'warning' ? 'text-yellow-500' :
                            log.type === 'error' ? 'text-red-500' :
                            'text-slate-400'
                          }`}>
                            {log.type === 'success' ? '✔ ' : log.type === 'warning' ? '⚠ ' : '• '}
                            {log.message}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* ==================== VIEW 6: SETTINGS (ENCODERS) ==================== */}
              {activeTab === 'settings' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  
                  {/* Settings parameters */}
                  <div className="lg:col-span-7 space-y-6">
                    
                    {/* Encoder settings */}
                    <div className={`p-6 rounded-2xl border space-y-5 ${
                      isLightTheme ? 'bg-white border-slate-200' : 'bg-[#121214] border-white/5'
                    }`}>
                      <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                        <Sliders className="h-4.5 w-4.5 text-green-500" />
                        <h4 className="text-sm font-bold text-white">Hardware Video Encoders</h4>
                      </div>

                      <div className="space-y-4">
                        
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-400 block">Cast Resolution & FPS Cap</label>
                          <select
                            value={`${resolution}-${fps}`}
                            onChange={(e) => {
                              const [res, rFps] = e.target.value.split('-');
                              const rFpsNum = Number(rFps);
                              if (isConnected) {
                                emit('set-resolution', res);
                                emit('set-fps', rFpsNum);
                              } else {
                                setResolution(res as any);
                                setFps(rFpsNum);
                                addLog('info', `Swapped profile target (Offline): ${res} @ ${rFps} FPS.`);
                              }
                            }}
                            className="w-full bg-[#0A0A0B] border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none focus:border-green-500"
                          >
                            <option value="1080p-60">1080p @ 60 FPS (FHD Quality)</option>
                            <option value="720p-120">720p @ 120 FPS (Competitive low delay)</option>
                            <option value="720p-30">720p @ 30 FPS (Eco saver bandwidth)</option>
                            <option value="1440p-60">1440p @ 60 FPS (Lossless QHD)</option>
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-400 block">Audio Channel Casting</label>
                          <select
                            value={audioSource}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (isConnected) {
                                emit('set-audio-source', val);
                              } else {
                                setAudioSource(val);
                                addLog('info', `Audio channel routing updated (Offline): ${val}.`);
                              }
                            }}
                            className="w-full bg-[#0A0A0B] border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none focus:border-green-500"
                          >
                            <option value="game-only">Game Sound FX Stream only</option>
                            <option value="game-mic">Game Sound + Mobile Microphone</option>
                            <option value="none">Muted (Zero audio bandwidth)</option>
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-400 block">Compression Codec</label>
                          <select
                            value={codec}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (isConnected) {
                                emit('set-codec', val);
                              } else {
                                setCodec(val);
                                addLog('success', `Codec hardware accelerator binding swapped (Offline): ${val.toUpperCase()}.`);
                              }
                            }}
                            className="w-full bg-[#0A0A0B] border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none focus:border-green-500"
                          >
                            <option value="h265">H.265 / HEVC hardware accelerated (Low bandwidth, recommended)</option>
                            <option value="h264">H.264 / AVC legacy (Highest device compatibility)</option>
                            <option value="vp9">VP9 compression (Google codec, high fidelity)</option>
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-400 block">Network MTU Size (bytes)</label>
                          <select
                            value={mtuSize}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (isConnected) {
                                emit('set-mtu-size', val);
                              } else {
                                setMtuSize(val);
                                addLog('info', `MTU payload frame size bounded at ${val} bytes (Offline).`);
                              }
                            }}
                            className="w-full bg-[#0A0A0B] border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none focus:border-green-500"
                          >
                            <option value="1500">1500 bytes (Default ethernet standard)</option>
                            <option value="1400">1400 bytes (Highly optimized Wi-Fi tunnel, recommended)</option>
                            <option value="1200">1200 bytes (VPN / High latency fallback)</option>
                          </select>
                        </div>

                      </div>
                    </div>

                    {/* Latency modes choice */}
                    <div className={`p-6 rounded-2xl border space-y-4 ${
                      isLightTheme ? 'bg-white border-slate-200' : 'bg-[#121214] border-white/5'
                    }`}>
                      <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                        <Cpu className="h-4.5 w-4.5 text-green-500" />
                        <h4 className="text-sm font-bold text-white">Stream Buffering Modes</h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {[
                          { mode: 'ultra-low', title: 'Zero Latency Link', desc: 'Pre-allocate buffers to achieve sub-5ms delay. Optimal for competitive MOBAs and shooters.' },
                          { mode: 'balanced', title: 'Balanced Smooth', desc: 'Adds minor 15ms frame buffer to protect against Wi-Fi packet jitter. Recommended for RPGs.' }
                        ].map((item) => (
                          <button
                            key={item.mode}
                            onClick={() => {
                              setLatencyPreference(item.mode);
                              addLog('success', `Buffering mode calibrated: "${item.title}".`);
                            }}
                            className={`text-left p-4 rounded-xl border flex flex-col justify-between h-36 transition-all cursor-pointer ${
                              latencyPreference === item.mode
                                ? 'bg-green-500/5 border-green-500'
                                : 'bg-[#0A0A0B] border-white/5 hover:bg-white/5'
                            }`}
                          >
                            <span className={`text-xs font-bold ${latencyPreference === item.mode ? 'text-green-400' : 'text-slate-300'}`}>
                              {item.title}
                            </span>
                            <p className="text-[10px] text-slate-500 leading-normal mt-2">
                              {item.desc}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>

                  </div>

                  {/* Right side options details (5 columns) */}
                  <div className="lg:col-span-5 space-y-6">
                    
                    {/* Security credentials card */}
                    <div className={`p-5 rounded-2xl border space-y-4 ${
                      isLightTheme ? 'bg-white border-slate-200' : 'bg-[#121214] border-white/5'
                    }`}>
                      <h4 className="text-sm font-bold text-white">Secure DTLS Encapsulation</h4>
                      
                      <div className="space-y-3.5">
                        <div className="p-3.5 rounded-xl bg-[#0A0A0B] border border-white/5 flex items-start gap-3">
                          <ShieldAlert className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                          <div>
                            <h5 className="text-[11px] font-semibold text-slate-200">Localhost WebRTC Peer Link</h5>
                            <p className="text-[10px] text-slate-500 leading-normal mt-0.5">
                              P2P stream is authenticated using secure DTLS handshakes on local subnets.
                            </p>
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-[#0A0A0B] border border-white/5 flex items-start gap-3">
                          <ShieldCheck className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                          <div>
                            <h5 className="text-[11px] font-semibold text-slate-200">Local Loop Encryption</h5>
                            <p className="text-[10px] text-slate-500 leading-normal mt-0.5">
                              Video packets are protected via dynamic AES-256 session keys generated upon pairing.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>

                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </main>
      </div>

    </div>
  );
}
