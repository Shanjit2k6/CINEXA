import { motion } from 'framer-motion';
import { Heart, Film, Tv, Gamepad2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';
import { getImageUrl } from '../services/tmdb';

const TABS = [
  { key: 'all', label: 'All', Icon: Heart },
  { key: 'movie', label: 'Movies', Icon: Film },
  { key: 'tv', label: 'TV Shows', Icon: Tv },
];

export default function FavoritesPage() {
  const { favorites, removeFavorite, loading } = useFavorites();
  const { user } = useAuth();
  const [tab, setTab] = useState('all');

  if (!user) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <Heart size={64} style={{ color: 'var(--color-gold)', opacity: 0.3, marginBottom: 20 }} />
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 24, marginBottom: 8 }}>Sign in to save favorites</h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: 24 }}>Create an account to save movies and shows</p>
        <Link to="/login">
          <button className="btn-gold" style={{ padding: '12px 32px', borderRadius: 30, fontSize: 15 }}>Sign In</button>
        </Link>
      </div>
    );
  }

  const filtered = tab === 'all' ? favorites : favorites.filter((f) => f.mediaType === tab);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 32, fontWeight: 700, marginBottom: 24 }}>My Favorites</h1>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 28, flexWrap: 'wrap' }}>
        {TABS.map(({ key, label, Icon }) => (
          <button key={key} onClick={() => setTab(key)} style={{
            padding: '8px 20px', borderRadius: 24, fontSize: 13, fontWeight: 500,
            fontFamily: 'var(--font-body)', display: 'flex', alignItems: 'center', gap: 6,
            cursor: 'pointer', transition: 'all 0.3s ease',
            background: tab === key ? 'linear-gradient(135deg, #D4AF37, #F5D76E)' : 'rgba(255,255,255,0.05)',
            color: tab === key ? '#0B0B0B' : 'var(--color-text-muted)',
            border: tab === key ? 'none' : '1px solid var(--color-border)',
          }}>
            <Icon size={15} /> {label}
            {key !== 'all' && (
              <span style={{ fontSize: 11, opacity: 0.7 }}>
                ({favorites.filter((f) => f.mediaType === key).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      {filtered.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 16 }}>
          {filtered.map((item, i) => {
            const mediaType = item.mediaType;
            const title = item.title || 'Untitled';
            const image = item.poster_path ? getImageUrl(item.poster_path, 'w342') : item.background_image || '';
            
            // Safer ID parsing: split by first dash but preserve the rest
            const originalId = item.id?.split('-').slice(1).join('-');
            const path = `/${mediaType}/${originalId}`;

            return (
              <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="media-card">
                <Link to={path} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', background: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
                    <div style={{ aspectRatio: '2/3' }}>
                      {image && <img src={image} alt={title} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                    </div>
                    <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); removeFavorite(mediaType, originalId); }} style={{
                      position: 'absolute', top: 8, right: 8, width: 32, height: 32, borderRadius: '50%',
                      background: 'rgba(0,0,0,0.7)', border: 'none', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F87171',
                    }}>
                      <Trash2 size={14} />
                    </button>
                    <div style={{ position: 'absolute', top: 8, left: 8, padding: '3px 10px', borderRadius: 12, background: 'rgba(0,0,0,0.7)', fontSize: 11, fontWeight: 600, color: '#D4AF37', textTransform: 'capitalize' }}>
                      {mediaType}
                    </div>
                    <div style={{ padding: '10px 12px' }}>
                      <p style={{ fontFamily: 'var(--font-heading)', fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title}</p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--color-text-muted)' }}>
          <Heart size={48} style={{ opacity: 0.2, marginBottom: 16 }} />
          <p style={{ fontSize: 18, fontWeight: 500, marginBottom: 8 }}>No favorites yet</p>
          <p style={{ fontSize: 14 }}>Start exploring and save content you love</p>
        </div>
      )}
    </motion.div>
  );
}
