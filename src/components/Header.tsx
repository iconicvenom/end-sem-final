import { Sun, Moon, Rocket, Wifi } from 'lucide-react';
import { cn } from '../lib/utils';

interface HeaderProps {
  isDark: boolean;
  toggleTheme: () => void;
  status: 'online' | 'offline';
}

export const Header = ({ isDark, toggleTheme, status }: HeaderProps) => {
  return (
    <header className="border-b border-white/10 bg-background/50 backdrop-blur-xl sticky top-0 z-50">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-cyber-cyan text-deep-navy rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.4)]">
            <Rocket className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-orbitron tracking-tighter text-cyber-cyan">COSMO</h1>
            <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 font-medium">Orbital Intelligence Terminal</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-8 text-[11px] font-orbitron text-gray-400">
          <div className="flex items-center gap-2">
            <span className={cn("w-2 h-2 rounded-full", status === 'online' ? 'bg-green-500 animate-pulse' : 'bg-red-500')}></span>
            SYSTEM STATUS: {status.toUpperCase()}
          </div>
          <div className="flex items-center gap-2">
            <Wifi className="w-3 h-3" />
            DATALINK: STABLE
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-white/10 hover:bg-white/5 transition-colors"
          >
            {isDark ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-cyber-blue" />}
          </button>
        </div>
      </div>
    </header>
  );
};
