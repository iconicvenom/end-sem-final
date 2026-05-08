import type { Astronaut } from '../hooks/useISSData';
import { Users, User } from 'lucide-react';

interface AstronautListProps {
  people: Astronaut[];
}

export const AstronautList = ({ people }: AstronautListProps) => {
  return (
    <div className="glass-card p-5 cyber-border h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-orbitron text-cyber-cyan flex items-center gap-2">
          <Users className="w-4 h-4" />
          PERSONNEL IN ORBIT
        </h3>
        <span className="text-lg font-bold text-cyber-cyan">{people.length}</span>
      </div>
      
      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-2">
        {people.length > 0 ? (
          people.map((p, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5 hover:border-cyber-cyan/20 transition-all">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-cyber-cyan/10 flex items-center justify-center">
                  <User className="w-4 h-4 text-cyber-cyan" />
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-200">{p.name}</div>
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest">{p.craft}</div>
                </div>
              </div>
              <div className="text-[10px] px-2 py-0.5 bg-green-500/10 text-green-400 rounded-full border border-green-500/20">
                ACTIVE
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-10 text-gray-500 text-xs">NO PERSONNEL DATA</div>
        )}
      </div>
    </div>
  );
};
