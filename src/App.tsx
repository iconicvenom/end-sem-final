import { useState, useEffect } from 'react';
import { useISSData } from './hooks/useISSData';
import { useNewsData } from './hooks/useNewsData';
import { useChat } from './hooks/useChat';
import { Header } from './components/Header';
import { ISSMap } from './components/ISSMap';
import { NewsFeed } from './components/NewsFeed';
import { DashboardCharts } from './components/DashboardCharts';
import { AstronautList } from './components/AstronautList';
import { Chatbot } from './components/Chatbot';
import { Map as MapIcon, Newspaper, Navigation, Globe } from 'lucide-react';

function App() {
  const [isDark, setIsDark] = useState(true);
  const [selectedNewsCategory, setSelectedNewsCategory] = useState<string | null>(null);
  
  const { positions, currentPos, people, loading: issLoading } = useISSData();
  const { articles, loading: newsLoading, error: newsError, refresh: refreshNews } = useNewsData();
  const { messages, sendMessage, isTyping, clearChat } = useChat({ currentPos, people }, articles);

  useEffect(() => {
    if (isDark) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-cyber-cyan selection:text-deep-navy">
      <Header 
        isDark={isDark} 
        toggleTheme={() => setIsDark(!isDark)} 
        status={issLoading ? 'offline' : 'online'} 
      />

      <main className="container mx-auto px-4 py-8 pb-28">
        {/* Top Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'ALTITUDE', value: '408 KM', icon: Globe },
            { label: 'VELOCITY', value: `${currentPos?.speed ? Math.round(currentPos.speed).toLocaleString() : '27,600'} KM/H`, icon: Navigation, active: true },
            { label: 'LATITUDE', value: currentPos?.latitude.toFixed(4) || '0.0000', icon: MapIcon },
            { label: 'LONGITUDE', value: currentPos?.longitude.toFixed(4) || '0.0000', icon: MapIcon },
          ].map((stat, i) => (
            <div key={i} className="glass-card p-4 cyber-border relative overflow-hidden group">
              <div className="flex items-center gap-3 relative z-10">
                <div className={`p-2 rounded-lg ${stat.active ? 'bg-cyber-cyan text-deep-navy shadow-[0_0_10px_rgba(34,211,238,0.5)]' : 'bg-white/5 text-gray-400'}`}>
                  <stat.icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 font-orbitron">{stat.label}</p>
                  <p className="text-sm font-bold tracking-widest">{stat.value}</p>
                </div>
              </div>
              <div className="absolute -right-2 -bottom-2 opacity-5 group-hover:opacity-10 transition-opacity">
                <stat.icon className="w-12 h-12" />
              </div>
            </div>
          ))}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-12 gap-8">
          
          {/* Left Column: Map & Personnel */}
          <div className="col-span-12 lg:col-span-8 flex flex-col gap-8">
            <div className="h-[450px] relative">
              <div className="absolute top-4 left-4 z-10">
                <span className="px-3 py-1 bg-cyber-cyan text-deep-navy text-[10px] font-orbitron font-bold rounded shadow-[0_0_10px_rgba(34,211,238,0.5)]">
                  LIVE TELEMETRY
                </span>
              </div>
              <ISSMap positions={positions} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-[400px]">
              <DashboardCharts 
                positions={positions} 
                newsArticles={articles} 
                onPieClick={setSelectedNewsCategory}
              />
            </div>
          </div>

          {/* Right Column: News & Astronauts */}
          <div className="col-span-12 lg:col-span-4 flex flex-col gap-8">
             <div className="h-[500px]">
                <div className="flex items-center gap-2 mb-4">
                  <Newspaper className="w-5 h-5 text-cyber-cyan" />
                  <h2 className="text-sm font-orbitron text-cyber-cyan">INTELLIGENCE FEED</h2>
                </div>
                <NewsFeed 
                  articles={articles} 
                  loading={newsLoading} 
                  error={newsError}
                  refresh={refreshNews}
                  selectedCategory={selectedNewsCategory}
                  onFilterChange={setSelectedNewsCategory}
                />
             </div>

             <div className="h-[350px]">
                <AstronautList people={people} />
             </div>
          </div>

        </div>
      </main>

      <Chatbot 
        messages={messages} 
        sendMessage={sendMessage} 
        isTyping={isTyping} 
        clearChat={clearChat} 
      />

      {/* Footer Decoration */}
      <footer className="container mx-auto px-4 py-8 border-t border-white/5 mt-12 flex justify-between items-center text-[10px] font-orbitron text-gray-500">
        <div>© 2026 COSMO ORBITAL. ALL RIGHTS RESERVED.</div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-cyber-cyan rounded-full animate-pulse"></span> TERMINAL: ACTIVE</span>
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-cyber-blue rounded-full animate-pulse"></span> SYNC: STABLE</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
