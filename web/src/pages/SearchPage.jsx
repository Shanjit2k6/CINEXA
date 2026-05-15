import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Film, Tv, X, Clock, Play, Star } from 'lucide-react';
import MediaCard from '../components/ui/MediaCard';
import SkeletonCard from '../components/ui/SkeletonCard';
import { useDebounce } from '../hooks/useDebounce';
import { searchMulti, searchMovies, searchTV, getImageUrl } from '../services/tmdb';

const TABS = [
  { key: 'all', label: 'All', Icon: Search },
  { key: 'movie', label: 'Movies', Icon: Film },
  { key: 'tv', label: 'TV Shows', Icon: Tv },
];

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [tab, setTab] = useState('all');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');
  const [recentSearches, setRecentSearches] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const debouncedQuery = useDebounce(query, 400);

  // Safe localStorage helper
  const safeGetItem = (key, fallback = '[]') => {
    try {
      return JSON.parse(localStorage.getItem(key) || fallback);
    } catch (e) {
      console.error(`Error parsing localStorage key "${key}":`, e);
      return JSON.parse(fallback);
    }
  };

  useEffect(() => {
    setRecentSearches(safeGetItem('recentSearches'));
    setRecentlyViewed(safeGetItem('recentlyViewed'));
  }, []);

  const saveToHistory = (q) => {
    if (!q.trim()) return;
    try {
      const saved = safeGetItem('recentSearches');
      const filtered = saved.filter(s => typeof s === 'string' && s.toLowerCase() !== q.toLowerCase());
      const updated = [q, ...filtered].slice(0, 5);
      localStorage.setItem('recentSearches', JSON.stringify(updated));
      setRecentSearches(updated);

      // Track Indian movie interest
      const indianKeywords = ['tamil', 'hindi', 'telugu', 'malayalam', 'kannada', 'indian', 'bollywood', 'kollywood', 'tollywood'];
      const isIndianQuery = indianKeywords.some(keyword => q.toLowerCase().includes(keyword));
      if (isIndianQuery) {
        localStorage.setItem('cinexa_indian_interest', 'true');
        localStorage.setItem('cinexa_last_indian_search', new Date().getTime().toString());
      }
    } catch (e) {
      console.error('Error saving search history:', e);
    }
  };

  const clearHistory = () => {
    try {
      localStorage.removeItem('recentSearches');
      setRecentSearches([]);
    } catch (e) {
      console.error('Error clearing search history:', e);
    }
  };

  const removeSearch = (q) => {
    try {
      const updated = recentSearches.filter(s => s !== q);
      localStorage.setItem('recentSearches', JSON.stringify(updated));
      setRecentSearches(updated);
    } catch (e) {
      console.error('Error removing search item:', e);
    }
  };

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setSearched(false);
      setError('');
      return;
    }

    const doSearch = async () => {
      setLoading(true);
      setSearched(true);
      setError('');
      try {
        let data = [];
        if (tab === 'all') {
          const res = await searchMulti(debouncedQuery);
          data = res.results?.filter((r) => r.media_type !== 'person') || [];
          
          // Smart Disambiguation for "Dragon"
          if (debouncedQuery.toLowerCase().includes('dragon')) {
            const hasDragon2025 = data.find(m => m.id === 1288544);
            if (!hasDragon2025) {
              const retryRes = await searchMovies(`${debouncedQuery} Tamil`);
              const dragon2025 = retryRes.results?.find(m => m.id === 1288544);
              if (dragon2025) {
                data = [dragon2025, ...data];
              }
            } else {
              // Move it to top
              data = [hasDragon2025, ...data.filter(m => m.id !== 1288544)];
            }
          }
        } else if (tab === 'movie') {
          const res = await searchMovies(debouncedQuery);
          data = res.results || [];
          
          if (debouncedQuery.toLowerCase().includes('dragon')) {
            const hasDragon2025 = data.find(m => m.id === 1288544);
            if (!hasDragon2025) {
              const retryRes = await searchMovies(`${debouncedQuery} Tamil`);
              data = [...(retryRes.results || []), ...data];
              // Remove duplicates
              data = data.filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
            }
          }
        } else if (tab === 'tv') {
          const res = await searchTV(debouncedQuery);
          data = res.results || [];
        }
        setResults(data);
        if (data.length > 0) {
          saveToHistory(debouncedQuery);
        }
      } catch (err) {
        console.error('Search error:', err);
        if (err.response?.status === 401) {
          setError('Invalid or missing API key. Please check your .env file.');
        } else {
          setError('An error occurred while searching. Please try again.');
        }
        setResults([]);
      }
      setLoading(false);
    };

    doSearch();
  }, [debouncedQuery, tab]);


  useEffect(() => {
    const q = params.get('q');
    if (q) setQuery(q);
  }, [params]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Search header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{
          fontFamily: 'var(--font-heading)',
          fontSize: 32,
          fontWeight: 700,
          marginBottom: 20,
        }}>
          Search
        </h1>

        {/* Search input */}
        <div style={{
          position: 'relative',
          maxWidth: 600,
          marginBottom: 20,
        }}>
          <Search size={20} style={{
            position: 'absolute', left: 16, top: '50%',
            transform: 'translateY(-50%)', color: 'var(--color-text-dim)',
          }} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowHistory(true)}
            placeholder="Search movies, TV shows, anime..."
            className="input-dark"
            style={{
              width: '100%',
              padding: '14px 44px 14px 48px',
              borderRadius: 16,
              fontSize: 16,
            }}
          />
          {query && (
            <button
              onClick={() => { setQuery(''); setResults([]); setSearched(false); }}
              style={{
                position: 'absolute', right: 14, top: '50%',
                transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.1)',
                border: 'none', borderRadius: '50%', width: 28, height: 28,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: 'var(--color-text-muted)',
              }}
            >
              <X size={14} />
            </button>
          )}

          {/* Recent Searches Dropdown */}
          {showHistory && recentSearches.length > 0 && !query && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass"
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                marginTop: 8,
                zIndex: 100,
                borderRadius: 16,
                padding: '12px 0',
                border: '1px solid var(--color-border)',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
              }}
            >
              <div style={{
                padding: '4px 16px 8px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <span style={{ fontSize: 12, color: 'var(--color-text-dim)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Recent Searches</span>
                <button
                  onClick={(e) => { e.stopPropagation(); clearHistory(); }}
                  style={{
                    background: 'none', border: 'none', color: 'var(--color-gold)',
                    fontSize: 12, fontWeight: 500, cursor: 'pointer', opacity: 0.8
                  }}
                >
                  Clear All
                </button>
              </div>
              {recentSearches.map((s, i) => (
                <div
                  key={i}
                  className="search-history-item"
                  onClick={() => { setQuery(s); setShowHistory(false); }}
                  style={{
                    padding: '10px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    cursor: 'pointer',
                    transition: 'background 0.2s ease',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <Clock size={14} style={{ color: 'var(--color-text-dim)' }} />
                  <span style={{ flex: 1, fontSize: 14 }}>{s}</span>
                </div>
              ))}
            </motion.div>
          )}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {TABS.map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              style={{
                padding: '8px 20px',
                borderRadius: 24,
                fontSize: 13,
                fontWeight: 500,
                fontFamily: 'var(--font-body)',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                background: tab === key
                  ? 'linear-gradient(135deg, #D4AF37, #F5D76E)'
                  : 'rgba(255,255,255,0.05)',
                color: tab === key ? '#0B0B0B' : 'var(--color-text-muted)',
                border: tab === key
                  ? 'none'
                  : '1px solid var(--color-border)',
              }}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {error ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          color: '#F87171',
          background: 'rgba(248, 113, 113, 0.05)',
          borderRadius: 16,
          border: '1px solid rgba(248, 113, 113, 0.2)',
          marginTop: 20,
        }}>
          <X size={48} style={{ opacity: 0.5, marginBottom: 16 }} />
          <p style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>
            Connection Error
          </p>
          <p style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>
            {error}
          </p>
          <p style={{ fontSize: 12, marginTop: 16, opacity: 0.7 }}>
            CINEXA requires TMDb and RAWG keys for search.
          </p>
        </div>
      ) : loading ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
          gap: 16,
        }}>
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i}>
              <div className="skeleton" style={{ aspectRatio: '2/3', borderRadius: 12 }} />
              <div className="skeleton" style={{ height: 14, width: '70%', marginTop: 10, borderRadius: 4 }} />
            </div>
          ))}
        </div>
      ) : results.length > 0 ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
          gap: 16,
        }}>
          {results.map((item, i) => (
            <MediaCard
              key={item.id}
              item={item}
              mediaType={tab === 'all' ? (item.media_type || 'movie') : tab}
              index={i}
            />
          ))}
        </div>
      ) : searched ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          color: 'var(--color-text-muted)',
        }}>
          <Search size={48} style={{ opacity: 0.3, marginBottom: 16 }} />
          <p style={{ fontSize: 18, fontWeight: 500, marginBottom: 8 }}>
            No results found
          </p>
          <p style={{ fontSize: 14 }}>
            Try a different search term or category
          </p>
        </div>
      ) : (
        <div style={{
          textAlign: 'center',
          padding: '80px 20px',
          color: 'var(--color-text-muted)',
        }}>
          <Search size={64} style={{ opacity: 0.15, marginBottom: 20 }} />
          <p style={{ fontSize: 20, fontWeight: 500, fontFamily: 'var(--font-heading)' }}>
            Discover Entertainment
          </p>
          <p style={{ fontSize: 14, marginTop: 8, maxWidth: 400, margin: '8px auto 0' }}>
            Search for movies, TV shows, and anime
          </p>

          {recentlyViewed.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              style={{ marginTop: 48, textAlign: 'left' }}
            >
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 18, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Play size={18} color="var(--color-gold)" /> Jump Back In
              </h3>
              <div className="scroll-row no-scrollbar" style={{ display: 'flex', gap: 16, overflowX: 'auto', paddingBottom: 10 }}>
                {recentlyViewed.map((item, i) => (
                  <div key={`${item.id}-${i}`} style={{ width: 140, minWidth: 140 }}>
                    <Link to={`/${item.mediaType}/${item.id}`} style={{ textDecoration: 'none' }}>
                      <div style={{ position: 'relative', aspectRatio: '2/3', borderRadius: 12, overflow: 'hidden', border: '1px solid var(--color-border)', marginBottom: 8, transition: 'transform 0.3s ease' }}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                      >
                        <img 
                          src={item.poster_path ? getImageUrl(item.poster_path, 'w342') : '/placeholder-poster.jpg'} 
                          alt={item.title} 
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                        />
                        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '6px 10px', background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Star size={12} color="var(--color-gold)" fill="var(--color-gold)" />
                          <span style={{ fontSize: 12, color: '#fff', fontWeight: 700 }}>{item.vote_average?.toFixed(1)}</span>
                        </div>
                      </div>
                      <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>
                        {item.title}
                      </p>
                    </Link>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      )}

    </motion.div>
  );
}
