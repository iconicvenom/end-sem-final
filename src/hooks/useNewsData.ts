import { useState, useEffect } from 'react';

export interface NewsArticle {
  title: string;
  author: string;
  description: string;
  url: string;
  source: string;
  image: string;
  category: string;
  published_at: string;
}

const MEDIASTACK_API_KEY = import.meta.env.VITE_MEDIASTACK_API_KEY as string | undefined;
const MEDIASTACK_ENDPOINT = 'https://api.mediastack.com/v1/news';
const CACHE_KEY = 'cosmo_news_cache';
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

export const useNewsData = () => {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNews = async (force = false) => {
    setLoading(true);
    setError(null);

    if (!MEDIASTACK_API_KEY) {
      setError('Missing VITE_MEDIASTACK_API_KEY. Create cosmo-dashboard/.env and restart `npm run dev`.');
      setLoading(false);
      return;
    }

    if (!force) {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        try {
          const { data, timestamp } = JSON.parse(cached);
          if (Date.now() - timestamp < CACHE_TTL && Array.isArray(data)) {
            setArticles(data);
            setLoading(false);
            return;
          }
        } catch (e) {
          localStorage.removeItem(CACHE_KEY);
        }
      }
    }

    try {
      const url = new URL(MEDIASTACK_ENDPOINT);
      url.searchParams.set('access_key', MEDIASTACK_API_KEY);
      url.searchParams.set('categories', 'science,technology');
      url.searchParams.set('limit', '25');

      const response = await fetch(url.toString());
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error.message || 'API Error');
      }

      if (!data.data || !Array.isArray(data.data)) {
        throw new Error('Invalid data format from news API');
      }

      const formattedArticles: NewsArticle[] = data.data.map((art: {
        title?: string;
        author?: string;
        description?: string;
        url?: string;
        source?: string;
        image?: string;
        category?: string;
        published_at?: string;
      }) => ({
        title: art.title || 'No Title',
        author: art.author || 'Unknown',
        description: art.description || 'No description available.',
        url: art.url || '#',
        source: art.source || 'Unknown Source',
        image: art.image || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop',
        category: art.category || 'General',
        published_at: art.published_at || new Date().toISOString()
      }));

      setArticles(formattedArticles);
      localStorage.setItem(CACHE_KEY, JSON.stringify({ data: formattedArticles, timestamp: Date.now() }));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch news';
      setError(msg);
      console.error('News Fetch Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  return { articles, loading, error, refresh: () => fetchNews(true) };
};
