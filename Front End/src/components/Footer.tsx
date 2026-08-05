import { Link } from 'react-router-dom';
import { Gamepad2, Github, Mail, ShieldAlert, Heart } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-white/5 bg-[#0A0A0B] text-slate-400 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-3">
            <Link id="footer-logo" to="/" className="flex items-center gap-2 group">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-green-400 to-green-600 text-black">
                <Gamepad2 className="h-4.5 w-4.5 stroke-[2.5]" />
              </div>
              <span className="font-sans text-lg font-bold tracking-tight text-white transition-colors group-hover:text-green-400">
                Game<span className="text-green-500">Bridge</span>
              </span>
            </Link>
            <p className="text-sm text-slate-500 max-w-sm">
              Ultra-low latency screen and controller mirroring technology, tailored explicitly for the Xbox Series S Edge browser and Android device connection.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-bold text-sm tracking-wider uppercase mb-4">Resources</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link id="footer-link-home" to="/" className="hover:text-green-400 transition-colors">Home</Link>
              </li>
              <li>
                <Link id="footer-link-dash" to="/dashboard" className="hover:text-green-400 transition-colors">Stream Dashboard</Link>
              </li>
              <li>
                <Link id="footer-link-devs" to="/devices" className="hover:text-green-400 transition-colors">Device Setup</Link>
              </li>
              <li>
                <Link id="footer-link-sets" to="/settings" className="hover:text-green-400 transition-colors">Advanced Settings</Link>
              </li>
            </ul>
          </div>

          {/* Legal / Contact / GitHub */}
          <div>
            <h3 className="text-white font-bold text-sm tracking-wider uppercase mb-4">Support & Community</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  id="footer-github"
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-green-400 transition-colors"
                >
                  <Github className="h-4 w-4" />
                  <span>GitHub Repository</span>
                </a>
              </li>
              <li>
                <button
                  id="footer-privacy"
                  onClick={() => alert("Privacy Policy:\n\nGameBridge utilizes absolute local peer-to-peer streaming protocols. No gameplay, screens, or inputs are routed or saved on external servers.")}
                  className="flex items-center gap-2 hover:text-green-400 transition-colors text-left cursor-pointer"
                >
                  <ShieldAlert className="h-4 w-4" />
                  <span>Privacy Policy</span>
                </button>
              </li>
              <li>
                <a
                  id="footer-contact"
                  href="mailto:support@gamebridge.local"
                  className="flex items-center gap-2 hover:text-green-400 transition-colors"
                >
                  <Mail className="h-4 w-4" />
                  <span>Contact Support</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {currentYear} GameBridge Protocol. All rights reserved. Designed for Xbox Series S & X Edge browsers.</p>
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1">
              Made with <Heart className="h-3 w-3 text-red-500 fill-red-500" /> for gamers.
            </span>
            <span className="text-[10px] text-slate-600 font-mono tracking-widest uppercase">Build 1.2.0-stable</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
