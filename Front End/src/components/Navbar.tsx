import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Gamepad2, Menu, X, Smartphone, Tv, Wifi, Cpu } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useSocket } from '../hooks/useSocket';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { isConnected } = useSocket();

  // Connection indicator data (for mock state)
  const connectedStatus = {
    android: true,
    xbox: true,
    latency: '4ms'
  };

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Live Player', path: '/stream' },
    { name: 'Devices', path: '/devices' },
    { name: 'Settings', path: '/settings' },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-white/5 bg-[#0A0A0B]/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link id="nav-logo" to="/" className="flex items-center gap-2 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-green-400 to-green-600 text-black shadow-[0_0_15px_rgba(34,197,94,0.4)] transition-transform group-hover:scale-105">
                <Gamepad2 className="h-5 w-5 stroke-[2.5]" />
              </div>
              <span className="font-sans text-xl font-bold tracking-tight text-white transition-colors group-hover:text-green-400">
                Game<span className="text-green-500">Bridge</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                id={`nav-link-${item.name.toLowerCase()}`}
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `relative px-4 py-2 text-sm font-medium transition-colors duration-200 rounded-lg ${
                    isActive ? 'text-green-400' : 'text-slate-400 hover:text-green-400'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.name}</span>
                    {isActive && (
                      <motion.div
                        layoutId="activeNavIndicator"
                        className="absolute bottom-0 left-4 right-4 h-0.5 bg-gradient-to-r from-green-500 to-emerald-400 rounded-full"
                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>

          {/* Status Monitor pill */}
          <div className="hidden md:flex items-center gap-4">
            <div id="socket-status-indicator" className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-mono font-semibold transition-all ${
              isConnected 
                ? 'bg-green-500/10 border-green-500/20 text-green-400' 
                : 'bg-red-500/10 border-red-500/20 text-red-400'
            }`}>
              <span className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500 animate-pulse'}`} />
              <span>{isConnected ? 'SOCKET: CONNECTED' : 'SOCKET: DISCONNECTED'}</span>
            </div>

            <div className="flex items-center gap-3 rounded-full border border-white/5 bg-[#121214]/60 px-4 py-1.5 text-xs font-mono">
              <div className="flex items-center gap-1.5 text-slate-400">
                <Smartphone className="h-3.5 w-3.5 text-green-500" />
                <span className="text-slate-300">Android</span>
              </div>
              <div className="h-3 w-[1px] bg-white/5" />
              <div className="flex items-center gap-1.5 text-slate-400">
                <Tv className="h-3.5 w-3.5 text-green-500" />
                <span className="text-slate-300">Xbox</span>
              </div>
              <div className="h-3 w-[1px] bg-white/5" />
              <div className="flex items-center gap-1 text-green-400 font-semibold">
                <Wifi className="h-3.5 w-3.5 animate-pulse" />
                <span>{connectedStatus.latency}</span>
              </div>
            </div>

            <Link
              id="nav-quick-dashboard"
              to="/dashboard"
              className="relative inline-flex items-center justify-center rounded-xl bg-green-500 px-4 py-2 text-sm font-semibold text-black hover:bg-green-400 active:scale-[0.98] transition-all cursor-pointer shadow-[0_4px_20px_rgba(34,197,94,0.3)]"
            >
              Start Stream
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden">
            <button
              id="mobile-menu-toggle"
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white focus:outline-none"
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-b border-white/5 bg-[#0A0A0B]"
          >
            <div className="space-y-1 px-4 py-3">
              {navItems.map((item) => (
                <NavLink
                  id={`mobile-nav-link-${item.name.toLowerCase()}`}
                  key={item.name}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-2.5 text-base font-medium transition-colors ${
                      isActive
                        ? 'bg-white/5 text-green-400 border-l-2 border-green-500'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  {item.name}
                </NavLink>
              ))}

              <div className="pt-4 mt-4 border-t border-white/5 space-y-3">
                {/* Mobile Status info */}
                <div className="grid grid-cols-4 gap-1 text-center text-[10px] font-mono py-2 bg-[#121214] rounded-lg px-2">
                  <div>
                    <div className="text-slate-500">SOCKET</div>
                    <div className={isConnected ? 'text-green-400 font-bold' : 'text-red-400 font-bold'}>
                      {isConnected ? 'ONLINE' : 'OFFLINE'}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Android</div>
                    <div className="text-green-500 font-semibold">Active</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Xbox</div>
                    <div className="text-green-500 font-semibold">Active</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Ping</div>
                    <div className="text-green-400 font-semibold">4ms</div>
                  </div>
                </div>

                <Link
                  id="mobile-nav-start"
                  to="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="flex w-full items-center justify-center rounded-xl bg-green-500 py-3 text-sm font-semibold text-black hover:bg-green-400 transition-colors"
                >
                  Start Stream
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
