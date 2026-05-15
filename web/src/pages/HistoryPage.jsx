import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, Film, Tv, Trash2, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import MediaCard from '../components/ui/MediaCard';

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const savedHistory = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
    // Filter out duplicates and ensure only movies/tv remain (though game should already be gone)
    const filtered = savedHistory.filter(item => item.mediaType !== 'game');
    setHistory(filtered);
  }, []);

  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear your watch history?')) {
      localStorage.setItem('recentlyViewed', '[]');
      setHistory([]);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5 }}
      style={{ padding: '20px 0' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
        <button 
          onClick={() => navigate(-1)}
          style={{ 
            background: 'rgba(255,255,255,0.05)', 
            border: '1px solid var(--color-border)',
            borderRadius: '50%',
            width: 40,
            height: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: 'var(--color-text-primary)'
          }}
        >
          <ArrowLeft size={20} />
        </button>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 32, fontWeight: 700, margin: 0 }}>Watch History</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14, marginTop: 4 }}>Movies and TV shows you've recently viewed</p>
        </div>
        {history.length > 0 && (
          <button 
            onClick={clearHistory}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 20px',
              borderRadius: 30,
              background: 'rgba(248, 113, 113, 0.1)',
              border: '1px solid rgba(248, 113, 113, 0.2)',
              color: '#F87171',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(248, 113, 113, 0.2)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(248, 113, 113, 0.1)'}
          >
            <Trash2 size={16} />
            Clear History
          </button>
        )}
      </div>

      {history.length > 0 ? (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', 
          gap: 24 
        }}>
          {history.map((item, index) => (
            <MediaCard key={`${item.id}-${index}`} item={item} mediaType={item.mediaType} index={index} />
          ))}
        </div>
      ) : (
        <div style={{ 
          textAlign: 'center', 
          padding: '80px 20px',
          background: 'rgba(255,255,255,0.02)',
          borderRadius: 32,
          border: '1px dashed var(--color-border)'
        }}>
          <Clock size={64} style={{ color: 'var(--color-gold)', opacity: 0.2, marginBottom: 20 }} />
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 24, marginBottom: 12 }}>No history found</h2>
          <p style={{ color: 'var(--color-text-muted)', maxWidth: 400, margin: '0 auto 24px' }}>
            You haven't watched anything yet. Start exploring our vast collection of movies and TV shows!
          </p>
          <Link to="/">
            <button className="btn-gold" style={{ padding: '12px 32px', borderRadius: 30 }}>
              Start Browsing
            </button>
          </Link>
        </div>
      )}
    </motion.div>
  );
}
