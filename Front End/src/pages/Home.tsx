import { Link } from 'react-router-dom';
import { Zap, ShieldCheck, Gamepad2, ArrowRight, Play, Info, Layers, RefreshCw, Smartphone, Tv } from 'lucide-react';
import { motion } from 'motion/react';

export default function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } },
  };

  const featureCards = [
    {
      id: 'feat-latency',
      title: 'Ultra-Low Latency',
      desc: 'Proprietary encoding ensures sub-30ms response times for competitive play.',
      icon: Zap,
      color: 'from-green-500 to-emerald-400',
      hoverBorder: 'hover:border-green-500/30',
    },
    {
      id: 'feat-controller',
      title: 'Controller Ready',
      desc: 'Native Xbox Wireless Controller mapping for all touch-compatible Android games.',
      icon: Gamepad2,
      color: 'from-blue-500 to-indigo-400',
      hoverBorder: 'hover:border-blue-500/30',
    },
    {
      id: 'feat-security',
      title: 'Secure Bridge',
      desc: 'Military-grade AES-256 peer-to-peer encryption for your private game sessions.',
      icon: ShieldCheck,
      color: 'from-emerald-500 to-teal-400',
      hoverBorder: 'hover:border-emerald-500/30',
    },
  ];

  const guideSteps = [
    {
      num: '01',
      title: 'Connect Devices',
      desc: 'Ensure both your Android device and Xbox Series S are connected to the same 5GHz Wi-Fi network.',
    },
    {
      num: '02',
      title: 'Launch on Xbox',
      desc: 'Open the Microsoft Edge browser on your Xbox, and visit the provided GameBridge local network link.',
    },
    {
      num: '03',
      title: 'Pair & Play',
      desc: 'Scan the pairing QR Code or enter the secure PIN to instantly stream your favorite mobile games on the big screen.',
    },
  ];

  return (
    <div className="relative min-h-screen bg-[#0A0A0B] overflow-hidden text-slate-200">
      {/* Background Decorative Mesh / Gradients */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-green-600/10 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 -right-48 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[150px]" />
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#18181b_1px,transparent_1px),linear-gradient(to_bottom,#18181b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 relative z-10">
        
        {/* Hero Section */}
        <motion.div 
          className="text-center max-w-3xl mx-auto space-y-6"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          {/* Badge */}
          <motion.div 
            variants={itemVariants}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-bold uppercase tracking-widest font-mono"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            Low Latency v2.0 Live
          </motion.div>

          <motion.h1 
            variants={itemVariants}
            className="text-5xl font-black text-white tracking-tighter sm:text-6xl md:text-7xl leading-[0.9] font-sans"
          >
            Play Android Games <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-emerald-400 to-blue-500 drop-shadow-sm">
              on your Xbox Series S
            </span>
          </motion.h1>

          <motion.p 
            variants={itemVariants}
            className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed"
          >
            Stream your favorite mobile titles directly to your console with GameBridge. Zero hardware needed, just your browser and a stable connection.
          </motion.p>

          <motion.div 
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <Link
              id="hero-connect-btn"
              to="/devices"
              className="w-full sm:w-auto px-8 py-4 bg-green-500 hover:bg-green-400 text-black font-bold rounded-xl shadow-[0_8px_30px_rgb(34,197,94,0.3)] transition-transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2"
            >
              <Play className="h-5 w-5 fill-black" />
              <span>Connect Device</span>
            </Link>
            <a
              id="hero-learn-more-btn"
              href="#how-it-works"
              className="w-full sm:w-auto px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <Info className="h-5 w-5" />
              <span>Learn More</span>
            </a>
          </motion.div>
        </motion.div>

        {/* Floating Mock Graphic / Showcase */}
        <motion.div 
          className="mt-16 sm:mt-20 flex justify-center"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
        >
          <div className="relative rounded-2xl border border-white/5 bg-[#121214]/60 p-2 sm:p-4 shadow-2xl max-w-4xl w-full backdrop-blur-sm overflow-hidden">
            {/* Glossy overlay */}
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-zinc-700/50 to-transparent" />
            
            {/* Outer console screen bezel */}
            <div className="relative rounded-xl border border-white/5 bg-black aspect-[16/9] w-full flex items-center justify-center overflow-hidden shadow-inner group">
              {/* Mock Game background */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,#064e3b,transparent_60%),radial-gradient(circle_at_top_right,#111827,transparent)] opacity-80" />
              
              {/* Real-time Streaming UI simulation */}
              <div className="absolute top-4 left-4 flex items-center gap-2 rounded-lg bg-black/70 border border-white/5 px-2.5 py-1 text-[10px] font-mono text-slate-300">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                <span>STREAM ACTIVE</span>
                <span className="text-slate-500">|</span>
                <span>FPS: 120</span>
                <span className="text-slate-500">|</span>
                <span>LATENCY: 4.2ms</span>
              </div>

              <div className="absolute top-4 right-4 flex items-center gap-2 rounded-lg bg-black/70 border border-white/5 px-2.5 py-1 text-[10px] font-mono text-slate-300">
                <Gamepad2 className="h-3 w-3 text-green-400" />
                <span>XBOX CONTROLLER: ON</span>
              </div>

              <div className="flex flex-col items-center justify-center text-center px-4 space-y-4">
                <Gamepad2 className="h-14 w-14 text-green-500 animate-bounce" />
                <div>
                  <h3 className="text-xl font-bold font-sans text-white">Xbox Series S Stream View</h3>
                  <p className="text-xs text-slate-400 max-w-md mt-1">
                    Play popular mobile racing, action, or puzzle games directly on your console at up to 120 FPS.
                  </p>
                </div>
                <div className="flex gap-4">
                  <div className="flex items-center gap-1 bg-[#121214]/90 rounded-md px-3 py-1 text-xs border border-white/5">
                    <Smartphone className="h-3.5 w-3.5 text-slate-400" />
                    <span className="text-slate-400">Android Source</span>
                  </div>
                  <div className="flex items-center justify-center">
                    <ArrowRight className="h-4 w-4 text-green-500" />
                  </div>
                  <div className="flex items-center gap-1 bg-[#121214]/90 rounded-md px-3 py-1 text-xs border border-white/5">
                    <Tv className="h-3.5 w-3.5 text-slate-400" />
                    <span className="text-slate-400">Xbox Edge</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Feature Cards Section */}
        <div className="mt-28 sm:mt-32">
          <div className="text-center space-y-2 mb-16">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">Engineered for Perfection</h2>
            <p className="text-sm text-slate-400 max-w-lg mx-auto">
              Every detail is engineered to match local native gaming response, ensuring competitive performance.
            </p>
          </div>

          <motion.div 
            className="grid grid-cols-1 gap-8 md:grid-cols-3"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={containerVariants}
          >
            {featureCards.map((feat) => {
              const IconComp = feat.icon;
              return (
                <motion.div
                  id={feat.id}
                  key={feat.title}
                  variants={itemVariants}
                  className={`relative group rounded-2xl border border-white/5 bg-[#121214] p-6 sm:p-8 ${feat.hoverBorder} transition-colors duration-300 flex flex-col justify-between`}
                >
                  {/* Glowing hover accent */}
                  <div className="absolute inset-0 -z-10 rounded-2xl opacity-0 group-hover:opacity-100 bg-radial-gradient from-green-500/5 via-transparent to-transparent transition-opacity" />
                  
                  <div className="space-y-4">
                    <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-tr ${feat.color} text-black font-semibold shadow-md`}>
                      <IconComp className="h-6 w-6 stroke-[2]" />
                    </div>
                    <h3 className="text-lg font-bold text-white group-hover:text-green-400 transition-colors">
                      {feat.title}
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* How It Works Step-by-Step Guide */}
        <div id="how-it-works" className="mt-28 sm:mt-32 border-t border-white/5 pt-20">
          <div className="text-center space-y-2 mb-16">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">Three Steps to Connect</h2>
            <p className="text-sm text-slate-400 max-w-lg mx-auto">
              No complicated wires or router configurations. Complete these instructions to start casting.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {guideSteps.map((step, idx) => (
              <div 
                id={`guide-step-${idx + 1}`}
                key={step.num} 
                className="relative flex flex-col p-6 rounded-xl bg-[#121214]/60 border border-white/5"
              >
                <span className="text-5xl font-extrabold font-mono text-zinc-800 tracking-tighter mb-4">
                  {step.num}
                </span>
                <h3 className="text-lg font-bold text-slate-100 mb-2">{step.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <Link
              id="guide-start-btn"
              to="/devices"
              className="inline-flex items-center gap-2 text-sm font-semibold text-green-400 hover:text-green-300 transition-colors group"
            >
              <span>Get started and pair now</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
