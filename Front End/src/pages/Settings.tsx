import { useState } from 'react';
import { Sliders, Volume2, ShieldAlert, Cpu, Terminal, Play, CheckCircle2, RefreshCw, Layers, Wifi, Info } from 'lucide-react';
import { DiagnosticLog } from '../types';

export default function Settings() {
  // Config States
  const [resolution, setResolution] = useState('720p-120fps');
  const [audioSource, setAudioSource] = useState('game-only');
  const [latencyMode, setLatencyMode] = useState('ultra-low');
  const [codec, setCodec] = useState('h265');
  const [mtuSize, setMtuSize] = useState('1400');
  const [bitrate, setBitrate] = useState(12);

  // Mock Logs state
  const [logs, setLogs] = useState<DiagnosticLog[]>([
    { timestamp: '10:04:12', type: 'success', message: 'GameBridge signaling server connected.' },
    { timestamp: '10:04:13', type: 'info', message: 'Binding local WebRTC ICE candidates on 192.168.1.144' },
    { timestamp: '10:04:13', type: 'info', message: 'Registered Xbox Series S client on port 3000' },
    { timestamp: '10:04:14', type: 'success', message: 'H.265 hardware acceleration pipeline established!' },
    { timestamp: '10:04:15', type: 'info', message: 'Peer-to-peer data channel secured with DTLSv1.2 handshake.' }
  ]);
  const [isRefreshingLogs, setIsRefreshingLogs] = useState(false);

  // Run a complete diagnostic trace
  const runDiagnostics = () => {
    setIsRefreshingLogs(true);
    // Add multiple diagnostics step-by-step
    const initialLogs = [
      { timestamp: 'Current', type: 'info' as const, message: 'Initiating full connection diagnostics trace...' }
    ];
    setLogs(initialLogs);

    setTimeout(() => {
      setLogs(prev => [
        ...prev,
        { timestamp: 'Step 1', type: 'success' as const, message: 'Checked Android loopback: P2P controller active' }
      ]);
    }, 400);

    setTimeout(() => {
      setLogs(prev => [
        ...prev,
        { timestamp: 'Step 2', type: 'success' as const, message: 'STUN/TURN server responsive on localhost subnet' }
      ]);
    }, 800);

    setTimeout(() => {
      setLogs(prev => [
        ...prev,
        { timestamp: 'Step 3', type: 'warning' as const, message: 'Detected minor 2.4GHz Wi-Fi interference. Recommending 5GHz!' }
      ]);
    }, 1200);

    setTimeout(() => {
      setLogs(prev => [
        ...prev,
        { timestamp: 'Done', type: 'success' as const, message: 'Diagnostic tracing completed! No package loss detected.' }
      ]);
      setIsRefreshingLogs(false);
    }, 1600);
  };

  const clearLogs = () => {
    setLogs([]);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-slate-200 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">
              Advanced Settings
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Fine-tune the GameBridge streaming encoder, network packets, and WebRTC protocols.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-mono">v1.2.0 (Stable release)</span>
          </div>
        </div>

        {/* Settings Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Settings Parameters Panel (7 columns) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Stream Profiles & Resolutions */}
            <div className="rounded-2xl border border-white/5 bg-[#121214] p-6 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sliders className="h-4.5 w-4.5 text-green-500" />
                <span>Encoders & Profiles</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Resolution & Frame-rate Selector */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 block">Resolution & Frame-Rate Preset</label>
                  <select
                    id="settings-resolution"
                    value={resolution}
                    onChange={(e) => setResolution(e.target.value)}
                    className="w-full bg-[#0A0A0B] border border-white/5 rounded-xl px-3.5 py-2 text-xs text-slate-200 outline-none focus:border-green-500"
                  >
                    <option value="1080p-60fps">1080p @ 60 FPS (FHD Cinematic)</option>
                    <option value="720p-120fps">720p @ 120 FPS (Pro Low Latency)</option>
                    <option value="720p-60fps">720p @ 60 FPS (Balanced Mode)</option>
                    <option value="1440p-30fps">1440p @ 30 FPS (Max Quality)</option>
                  </select>
                </div>

                {/* Audio Source Stream Selector */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 block">Audio Casting Channel</label>
                  <select
                    id="settings-audio"
                    value={audioSource}
                    onChange={(e) => setAudioSource(e.target.value)}
                    className="w-full bg-[#0A0A0B] border border-white/5 rounded-xl px-3.5 py-2 text-xs text-slate-200 outline-none focus:border-green-500"
                  >
                    <option value="game-only">Game Audio stream only</option>
                    <option value="game-mic">Game Audio + Android Microphone</option>
                    <option value="disabled">Mute / Cast Video Only</option>
                  </select>
                </div>

                {/* Video Compression Codec */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 block">Hardware Video Encoder</label>
                  <select
                    id="settings-codec"
                    value={codec}
                    onChange={(e) => setCodec(e.target.value)}
                    className="w-full bg-[#0A0A0B] border border-white/5 rounded-xl px-3.5 py-2 text-xs text-slate-200 outline-none focus:border-green-500"
                  >
                    <option value="h265">H.265 / HEVC (Recommended, 40% less bandwidth)</option>
                    <option value="h264">H.264 / AVC (Legacy Compatibility)</option>
                    <option value="vp9">VP9 (High Fidelity color gamut)</option>
                  </select>
                </div>

                {/* WebRTC MTU packet sizing */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 block">MTU Buffer Size (Network)</label>
                  <select
                    id="settings-mtu"
                    value={mtuSize}
                    onChange={(e) => setMtuSize(e.target.value)}
                    className="w-full bg-[#0A0A0B] border border-white/5 rounded-xl px-3.5 py-2 text-xs text-slate-200 outline-none focus:border-green-500"
                  >
                    <option value="1500">1500 bytes (Default Ethernet)</option>
                    <option value="1400">1400 bytes (Optimized Wi-Fi tunnel)</option>
                    <option value="1200">1200 bytes (Highly unstable network fallback)</option>
                  </select>
                </div>

              </div>

              {/* Bitrate control */}
              <div className="space-y-2 pt-2 border-t border-white/5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Bandwidth limit control</span>
                  <span className="text-green-400 font-mono font-bold">{bitrate} Mbps</span>
                </div>
                <input
                  id="settings-bitrate-slider"
                  type="range"
                  min="2"
                  max="30"
                  value={bitrate}
                  onChange={(e) => setBitrate(Number(e.target.value))}
                  className="w-full accent-green-500 bg-[#0A0A0B] h-1 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {/* Latency optimization level */}
            <div className="rounded-2xl border border-white/5 bg-[#121214] p-6 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Cpu className="h-4.5 w-4.5 text-green-500" />
                <span>P2P Latency Controls</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    mode: 'ultra-low',
                    title: 'Ultra-low Latency',
                    desc: 'Prioritizes sub-10ms frame dispatching. Visual quality might drops during signal drops.',
                  },
                  {
                    mode: 'balanced',
                    title: 'Balanced',
                    desc: 'Smooth video scaling. Keeps latency under 20ms with minor buffer preservation.',
                  },
                  {
                    mode: 'quality',
                    title: 'High-Fidelity',
                    desc: 'Strict lossless colors and frame recovery. Latency averages around 35ms.',
                  },
                ].map((item) => (
                  <button
                    key={item.mode}
                    id={`latency-mode-${item.mode}`}
                    onClick={() => setLatencyMode(item.mode)}
                    className={`text-left p-3.5 rounded-xl border flex flex-col justify-between h-36 transition-all cursor-pointer ${
                      latencyMode === item.mode
                        ? 'bg-green-500/5 border-green-500'
                        : 'bg-[#0A0A0B] border-white/5 hover:bg-white/5'
                    }`}
                  >
                    <span className={`text-xs font-bold ${latencyMode === item.mode ? 'text-green-400' : 'text-slate-300'}`}>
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

          {/* Diagnostics console logs (5 columns) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Interactive console logs widget */}
            <div className="rounded-2xl border border-white/5 bg-[#121214] p-5 space-y-4 flex flex-col h-full justify-between">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                    <Terminal className="h-4.5 w-4.5 text-green-500" />
                    <span>Real-Time Logs</span>
                  </h3>
                  <div className="flex gap-2">
                    <button
                      onClick={clearLogs}
                      className="text-[10px] text-slate-500 hover:text-slate-300 cursor-pointer"
                    >
                      Clear
                    </button>
                    <span className="text-slate-750">|</span>
                    <button
                      onClick={runDiagnostics}
                      disabled={isRefreshingLogs}
                      className="text-[10px] text-green-500 hover:text-green-400 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`h-3 w-3 ${isRefreshingLogs ? 'animate-spin' : ''}`} />
                      <span>Trace</span>
                    </button>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400">
                  Monitor active WebRTC handshakes, signal strengths, and local video packet buffers.
                </p>
              </div>

              {/* Console window */}
              <div className="rounded-xl bg-[#0A0A0B] border border-white/5 p-4 font-mono text-xs space-y-2 h-72 overflow-y-auto mt-2 text-slate-300">
                {logs.length === 0 ? (
                  <p className="text-slate-600 italic text-center py-10">No log entries. Click "Trace" to diagnostic-check the network.</p>
                ) : (
                  logs.map((log, index) => (
                    <div key={index} className="flex items-start gap-2.5 leading-relaxed">
                      <span className="text-slate-600 shrink-0">[{log.timestamp}]</span>
                      <span className={`${
                        log.type === 'success' ? 'text-green-400' :
                        log.type === 'warning' ? 'text-yellow-500' :
                        log.type === 'error' ? 'text-red-400' :
                        'text-slate-400'
                      }`}>
                        {log.type === 'success' ? '✔ ' : log.type === 'warning' ? '⚠ ' : '• '}
                        {log.message}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="pt-4 border-t border-white/5 mt-2 space-y-2.5">
                <h4 className="text-xs font-bold text-slate-400">Stream Security Profile</h4>
                <div className="p-3.5 rounded-xl bg-[#0A0A0B] border border-white/5 flex items-start gap-3">
                  <ShieldAlert className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <h5 className="text-[11px] font-semibold text-slate-200">Localhost WebRTC Peer Link</h5>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      P2P stream is authenticated using DTLS handshake protocol over private 192.168.* subnets.
                    </p>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
