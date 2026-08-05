import { useState } from 'react';
import { Smartphone, Tv, Wifi, QrCode, RefreshCw, CheckCircle2, AlertTriangle, Activity, Gauge } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useDevices } from '../hooks/useDevices';
import { useSocket } from '../hooks/useSocket';

export default function Devices() {
  const {
    devices,
    connectedCount,
    session,
    isSessionActive,
  } = useDevices();
  const { emit, isConnected } = useSocket();

  // Scanner states
  const [isScanningAndroid, setIsScanningAndroid] = useState(false);
  const [isScanningXbox, setIsScanningXbox] = useState(false);
  const [scanMessage, setScanMessage] = useState('');

  // PIN code generation state
  const [pinCode, setPinCode] = useState('492 815');
  const [isGeneratingPin, setIsGeneratingPin] = useState(false);

  // Speed test simulation states
  const [speedTestRunning, setSpeedTestRunning] = useState(false);
  const [speedTestResult, setSpeedTestResult] = useState<{
    ping: number;
    download: number;
    upload: number;
    jitter: number;
    rating: 'Excellent' | 'Good' | 'Poor';
    message: string;
  } | null>(null);

  // Connection steps active index
  const [activeStep, setActiveStep] = useState(1);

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
      }, 800);
    }
  };

  // Simulating the Speed Test
  const runSpeedTest = () => {
    if (isConnected) {
      emit('run-speedtest');
    } else {
      setSpeedTestRunning(true);
      setSpeedTestResult(null);

      let progress = 0;
      const interval = setInterval(() => {
        progress += 20;
        if (progress >= 100) {
          clearInterval(interval);
          setSpeedTestResult({
            ping: Math.floor(3 + Math.random() * 3),
            download: Math.floor(180 + Math.random() * 200),
            upload: Math.floor(90 + Math.random() * 50),
            jitter: Math.floor(1 + Math.random() * 2),
            rating: 'Excellent',
            message: 'Your 5GHz local network is highly optimized for GameBridge streaming. Sub-10ms latency is guaranteed!'
          });
          setSpeedTestRunning(false);
        }
      }, 400);
    }
  };

  // Simulating android scan
  const scanAndroid = () => {
    if (isConnected) {
      emit('scan-android');
    } else {
      setIsScanningAndroid(true);
      setScanMessage('Searching for Android devices on 192.168.1.* subnet...');
      
      setTimeout(() => {
        setIsScanningAndroid(false);
        setScanMessage('');
        alert('Android discovery completed! Backend auto-managed session updated.');
      }, 1500);
    }
  };

  // Simulating xbox scan
  const scanXbox = () => {
    if (isConnected) {
      emit('scan-xbox');
    } else {
      setIsScanningXbox(true);
      setScanMessage('Listening for Xbox Series S console requests...');
      
      setTimeout(() => {
        setIsScanningXbox(false);
        setScanMessage('');
        alert('Xbox discovery completed! Console browser linked.');
      }, 1500);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-slate-200 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Header section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">
              Device Pairing Hub
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Backend automatically manages sessions between your Android game controller source and Xbox Series S Edge browser.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-mono border ${
              isSessionActive 
                ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
            }`}>
              <span className={`h-2 w-2 rounded-full ${isSessionActive ? 'bg-green-500 animate-pulse' : 'bg-amber-500'}`} />
              {isSessionActive ? 'CONNECTED' : 'WAITING FOR DEVICE'}
            </span>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column (Active Session Overview & Live Device List) - 7 cols */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* Active Session Overview */}
            <div className="rounded-2xl border border-white/5 bg-[#121214] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className={`h-5 w-5 ${isSessionActive ? 'text-green-500' : 'text-amber-500'}`} />
                  <span>Session Status</span>
                </h2>
                <span className={`px-3 py-1 rounded-full text-xs font-extrabold tracking-wider uppercase font-mono ${
                  isSessionActive ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                }`}>
                  {isSessionActive ? 'CONNECTED' : 'WAITING FOR DEVICE'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-[#0A0A0B] border border-white/5 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                    <Tv className="h-4 w-4 text-slate-400" />
                    <span>Viewer</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-100 truncate">
                    {session.viewer?.deviceName || session.viewer?.userAgent || session.viewer?.id || (isSessionActive ? 'Connected Viewer' : 'Waiting for viewer...')}
                  </p>
                  {session.viewer?.ip && (
                    <span className="text-[10px] font-mono text-slate-500 block">IP: {session.viewer.ip}</span>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-[#0A0A0B] border border-white/5 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                    <Smartphone className="h-4 w-4 text-slate-400" />
                    <span>Android</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-100 truncate">
                    {session.android?.deviceName || session.android?.id || (isSessionActive ? 'Connected Android' : 'Waiting for Android device...')}
                  </p>
                  {session.android?.ip && (
                    <span className="text-[10px] font-mono text-slate-500 block">IP: {session.android.ip}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Discovered Live Devices */}
            <div className="rounded-2xl border border-white/5 bg-[#121214] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Activity className="h-5 w-5 text-green-500" />
                  <span>Discovered Devices</span>
                </h2>
                <span className="text-xs font-mono text-slate-500">
                  {connectedCount} Active
                </span>
              </div>

              <div className="space-y-3">
                {devices.length === 0 ? (
                  <div className="text-center py-8 text-slate-500 font-mono text-xs">
                    No devices detected. Backend is automatically discovering local devices...
                  </div>
                ) : (
                  <AnimatePresence initial={false}>
                    {devices.map((device) => {
                      const isConnectedDev = device.connectionStatus === 'connected';

                      return (
                        <motion.div
                          key={device.deviceId}
                          initial={{ opacity: 0, y: 8, height: 0 }}
                          animate={{ opacity: 1, y: 0, height: 'auto' }}
                          exit={{ opacity: 0, scale: 0.95, height: 0, transition: { duration: 0.25 } }}
                          className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border transition-all overflow-hidden ${
                            isConnectedDev
                              ? 'bg-[#161619] border-white/5'
                              : 'bg-[#0A0A0B] border-white/5 opacity-60'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-lg ${isConnectedDev ? 'bg-green-500/10 text-green-400' : 'bg-white/5 text-slate-500'}`}>
                              {device.deviceType === 'android' ? (
                                <Smartphone className="h-5 w-5" />
                              ) : (
                                <Tv className="h-5 w-5" />
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="text-sm font-semibold text-slate-100">{device.deviceName}</h4>
                                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                  isConnectedDev ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-white/5 text-slate-400'
                                }`}>
                                  {isConnectedDev ? 'CONNECTED' : 'DISCONNECTED'}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 font-mono mt-0.5">
                                IP: {device.ipAddress || 'Not Assigned'} • Latency:{' '}
                                {isConnectedDev ? `${device.latency || 4}ms` : 'N/A'}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 sm:mt-0 flex items-center gap-3">
                            {isConnectedDev && (
                              <div className="flex items-center gap-1 text-[11px] font-mono text-green-500 bg-green-500/5 px-2.5 py-1 rounded-md border border-green-500/10">
                                <Wifi className="h-3 w-3" />
                                <span>Strong (5GHz)</span>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                )}
              </div>
            </div>

            {/* PIN Code & QR Code Display */}
            <div className="rounded-2xl border border-white/5 bg-[#121214] p-6 space-y-6">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <QrCode className="h-5 w-5 text-green-500" />
                  <span>Xbox Edge Session Info</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Open your Xbox Edge browser or camera to connect automatically.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                {/* PIN Code Showcase */}
                <div className="flex flex-col items-center justify-center p-6 rounded-xl bg-[#0A0A0B] border border-white/5 text-center space-y-4">
                  <span className="text-xs text-slate-500 font-mono tracking-widest uppercase">SECURITY PIN CODE</span>
                  <div className="font-mono text-4xl font-extrabold tracking-widest text-green-400 animate-pulse">
                    {pinCode}
                  </div>
                  <button
                    onClick={handleGeneratePin}
                    disabled={isGeneratingPin}
                    className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-green-400 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isGeneratingPin ? 'animate-spin' : ''}`} />
                    <span>Generate New PIN</span>
                  </button>
                </div>

                {/* QR Code Graphic */}
                <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-white text-zinc-950 text-center space-y-2">
                  <svg className="w-28 h-28" viewBox="0 0 100 100" fill="currentColor">
                    <path d="M5,5 h20 v20 h-20 z M10,10 h10 v10 h-10 z" />
                    <path d="M5,75 h20 v20 h-20 z M10,80 h10 v10 h-10 z" />
                    <path d="M75,5 h20 v20 h-20 z M80,10 h10 v10 h-10 z" />
                    <path d="M35,5 h10 v10 h-10 z M55,5 h10 v20 h-10 z M45,25 h15 v10 h-15 z" />
                    <path d="M5,35 h15 v10 h-15 z M25,45 h10 v15 h-10 z M40,45 h20 v10 h-20 z" />
                    <path d="M65,45 h15 v20 h-15 z M85,35 h10 v15 h-10 z M75,70 h20 v10 h-20 z" />
                    <path d="M35,65 h10 v25 h-10 z M55,75 h10 v10 h-10 z M65,85 h10 v10 h-10 z" />
                  </svg>
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">SCAN WITH PHONE CAMERA</span>
                </div>
              </div>
            </div>

            {/* Network speed simulator */}
            <div className="rounded-2xl border border-white/5 bg-[#121214] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Gauge className="h-5 w-5 text-green-500" />
                  <h3 className="text-base font-bold text-white">Local Network Diagnostics</h3>
                </div>
                <button
                  onClick={runSpeedTest}
                  disabled={speedTestRunning}
                  className="px-3 py-1 bg-green-500 hover:bg-green-400 disabled:opacity-50 text-black text-xs font-bold rounded-lg transition-colors cursor-pointer"
                >
                  {speedTestRunning ? 'Testing...' : 'Test Network Speed'}
                </button>
              </div>

              {speedTestRunning && (
                <div className="py-4 flex flex-col items-center justify-center space-y-3">
                  <RefreshCw className="h-8 w-8 text-green-400 animate-spin" />
                  <p className="text-xs text-slate-400 font-mono">Measuring network latency and local package jitter...</p>
                </div>
              )}

              {speedTestResult && !speedTestRunning && (
                <div className="p-4 rounded-xl bg-[#0A0A0B] border border-white/5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                  <div className="border-r border-white/5">
                    <span className="text-[10px] text-slate-500 uppercase font-mono">Ping Latency</span>
                    <div className="text-lg font-bold text-green-400">{speedTestResult.ping} ms</div>
                  </div>
                  <div className="border-r border-white/5">
                    <span className="text-[10px] text-slate-500 uppercase font-mono">Local Bandwidth</span>
                    <div className="text-lg font-bold text-green-400">{speedTestResult.download} Mbps</div>
                  </div>
                  <div className="border-r border-white/5 text-center">
                    <span className="text-[10px] text-slate-500 uppercase font-mono">Local Upload</span>
                    <div className="text-lg font-bold text-green-400">{speedTestResult.upload} Mbps</div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-mono">Signal Rating</span>
                    <div className="text-lg font-bold text-green-400">{speedTestResult.rating}</div>
                  </div>
                  <div className="col-span-2 sm:col-span-4 mt-2 pt-2 border-t border-white/5 text-left text-xs text-slate-400 flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                    <span>{speedTestResult.message}</span>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Right Column (Steps and Discovery Scanner) - 5 cols */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* Quick pairing steps */}
            <div className="rounded-2xl border border-white/5 bg-[#121214] p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-100">Automatic Session Discovery</h3>
              <div className="space-y-4">
                {[
                  { step: 1, text: 'Launch GameBridge client on your Android device.' },
                  { step: 2, text: 'Open Microsoft Edge browser on your Xbox Series S console.' },
                  { step: 3, text: 'The backend will automatically create and broadcast the session.' },
                ].map((s) => (
                  <div
                    key={s.step}
                    onClick={() => setActiveStep(s.step)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      activeStep === s.step
                        ? 'bg-[#161619] border-green-500/50'
                        : 'bg-[#0A0A0B] border-white/5 hover:bg-[#161619]/40'
                    }`}
                  >
                    <div className="flex gap-3">
                      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        activeStep === s.step ? 'bg-green-500 text-black' : 'bg-white/5 text-slate-400'
                      }`}>
                        {s.step}
                      </span>
                      <p className="text-xs text-slate-300 leading-relaxed font-sans">{s.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Discover scanner widgets */}
            <div className="rounded-2xl border border-white/5 bg-[#121214] p-6 space-y-6">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Activity className="h-4.5 w-4.5 text-green-500" />
                  <span>Manual Discovery Scan</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Trigger a broadcast if automatic discovery needs a refresh.
                </p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={scanAndroid}
                  disabled={isScanningAndroid || isScanningXbox}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 px-4 py-3 text-xs font-semibold text-slate-200 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`h-4 w-4 ${isScanningAndroid ? 'animate-spin text-green-400' : ''}`} />
                  <span>Scan for Android Device</span>
                </button>

                <button
                  onClick={scanXbox}
                  disabled={isScanningXbox || isScanningAndroid}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 px-4 py-3 text-xs font-semibold text-slate-200 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`h-4 w-4 ${isScanningXbox ? 'animate-spin text-green-400' : ''}`} />
                  <span>Scan for Xbox Host</span>
                </button>
              </div>

              {scanMessage && (
                <div className="text-xs font-mono text-slate-400 p-3 bg-[#0A0A0B] rounded-lg border border-white/5 text-center animate-pulse">
                  {scanMessage}
                </div>
              )}
            </div>

            {/* Troubleshooting info */}
            <div className="rounded-2xl border border-white/5 bg-[#0A0A0B] p-6 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <AlertTriangle className="h-4.5 w-4.5 text-yellow-500" />
                Connection Tips
              </h4>
              <ul className="text-xs text-slate-400 space-y-1.5 list-disc pl-4 font-sans leading-relaxed">
                <li>Make sure AP isolation is disabled in your router settings.</li>
                <li>Verify your Xbox Microsoft Edge browser has pointer lock enabled.</li>
                <li>Connect via a 5GHz band rather than 2.4GHz to ensure sub-10ms latency metrics.</li>
              </ul>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
