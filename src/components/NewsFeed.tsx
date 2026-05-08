import { useState } from 'react';
import type { NewsArticle } from '../hooks/useNewsData';
import { Search, RefreshCw, ExternalLink, Calendar, User, X, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';

interface NewsFeedProps {
  articles: NewsArticle[];
  loading: boolean;
  error?: string | null;
  refresh: () => void;
  onFilterChange: (category: string | null) => void;
  selectedCategory: string | null;
}

export const NewsFeed = ({ articles, loading, error, refresh, onFilterChange, selectedCategory }: NewsFeedProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'source'>('date');

  const filteredArticles = articles
    .filter(a => {
      const title = (a.title || '').toLowerCase();
      const desc = (a.description || '').toLowerCase();
      const search = searchTerm.toLowerCase();
      const matchesSearch = title.includes(search) || desc.includes(search);
      
      const cat = (a.category || '').toLowerCase();
      const selected = (selectedCategory || '').toLowerCase();
      const matchesCategory = !selectedCategory || cat === selected;
      
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.published_at).getTime() - new Date(a.published_at).getTime();
      }
      return a.source.localeCompare(b.source);
    });

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 sticky top-0 bg-background/80 backdrop-blur-md z-10 py-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search news..."
            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-cyber-cyan/50 text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-3">
          <select 
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs focus:outline-none"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
          >
            <option value="date">Sort by Date</option>
            <option value="source">Sort by Source</option>
          </select>
          
          <button 
            onClick={refresh}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            title="Refresh News"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-cyber-cyan' : ''}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-3 text-xs text-red-400">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {selectedCategory && (
        <div className="flex items-center gap-2 mb-4">
          <span className="text-[10px] text-gray-500 uppercase tracking-widest">Filtered by:</span>
          <div className="flex items-center gap-1 px-2 py-1 bg-cyber-cyan/10 border border-cyber-cyan/30 text-cyber-cyan text-[10px] rounded font-bold">
            {selectedCategory.toUpperCase()}
            <button onClick={() => onFilterChange(null)}>
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 overflow-y-auto pr-2 custom-scrollbar">
        {loading && articles.length === 0 ? (
          <div className="flex items-center justify-center h-40">
            <div className="pulse-cyan text-cyber-cyan font-orbitron text-xs">SYNCING INTEL...</div>
          </div>
        ) : filteredArticles.length > 0 ? (
          filteredArticles.slice(0, 10).map((article, idx) => (
            <div key={idx} className="glass-card overflow-hidden group hover:border-cyber-cyan/40 transition-all duration-300">
              <div className="flex flex-col md:flex-row h-full">
                <div className="md:w-1/3 h-48 md:h-auto overflow-hidden">
                  <img 
                    src={article.image} 
                    alt={article.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => (e.currentTarget.src = 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop')}
                  />
                </div>
                <div className="p-5 md:w-2/3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-0.5 bg-cyber-cyan/20 text-cyber-cyan text-[10px] rounded uppercase font-bold tracking-tighter">
                        {article.category}
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium">
                        {article.source}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold leading-tight mb-2 group-hover:text-cyber-cyan transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-sm text-gray-400 line-clamp-2 mb-4 leading-relaxed">
                      {article.description}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
                    <div className="flex items-center gap-4 text-[11px] text-gray-500">
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        <span className="truncate max-w-[80px]">{article.author}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{format(new Date(article.published_at), 'MMM dd, yyyy')}</span>
                      </div>
                    </div>
                    <a 
                      href={article.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-cyber-cyan hover:underline font-bold"
                    >
                      FULL REPORT <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-20 text-gray-500 font-orbitron text-xs">NO DATA FOUND</div>
        )}
      </div>
    </div>
  );
};
