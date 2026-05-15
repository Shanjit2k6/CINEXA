import { motion } from 'framer-motion';
import { User, Mail, LogOut, Heart, Clock, Settings, ChevronRight, Shield, Flame, Star, Search, Play } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { useTheme } from '../context/ThemeContext';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getImageUrl } from '../services/tmdb';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const { favorites } = useFavorites();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  // Safe localStorage helper
  const safeGetItem = (key, fallback = '[]') => {
    try {
      const item = localStorage.getItem(key);
      if (!item) return JSON.parse(fallback);
      return JSON.parse(item);
    } catch (e) {
      console.error(`Error parsing localStorage key "${key}":`, e);
      return JSON.parse(fallback);
    }
  };

  const recentSearches = safeGetItem('recentSearches');
  const recentlyViewed = safeGetItem('recentlyViewed');
  const hasIndianInterest = localStorage.getItem('cinexa_indian_interest') === 'true';

  if (!user) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <User size={64} style={{ color: 'var(--color-gold)', opacity: 0.3, marginBottom: 20 }} />
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 24, marginBottom: 8 }}>Welcome to CINEXA</h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: 24 }}>Sign in to access your profile</p>
        <Link to="/login">
          <button className="btn-gold" style={{ padding: '12px 32px', borderRadius: 30, fontSize: 15 }}>Sign In</button>
        </Link>
      </div>
    );
  }

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Signed out');
      navigate('/');
    } catch {
      toast.error('Failed to sign out');
    }
  };

  const stats = [
    { label: 'Movies', count: favorites.filter((f) => f.mediaType === 'movie').length, icon: '🎬' },
    { label: 'TV Shows', count: favorites.filter((f) => f.mediaType === 'tv').length, icon: '📺' },
  ];

  const menuItems = [
    { label: 'My Favorites', icon: <Heart size={20} />, path: '/favorites', color: '#F87171' },
    { label: 'Watch History', icon: <Clock size={20} />, path: '/history', color: '#60A5FA' },
    { label: 'Account Settings', icon: <Settings size={20} />, path: '/settings', color: '#A78BFA' },
    { label: 'Privacy & Security', icon: <Shield size={20} />, path: '/privacy', color: '#4ADE80' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      style={{ maxWidth: 600, margin: '0 auto', paddingBottom: 60 }}
    >
      {/* Profile header */}
      <div className="glass" style={{
        borderRadius: 24, padding: '40px 32px', textAlign: 'center', marginBottom: 24,
        position: 'relative', overflow: 'hidden',
        border: '1px solid rgba(212,175,55,0.2)',
      }}>
        {/* Animated background element */}
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          style={{
            position: 'absolute', top: -100, right: -100, width: 300, height: 300,
            borderRadius: '50%', background: 'radial-gradient(circle, rgba(212,175,55,0.1) 0%, transparent 70%)',
            pointerEvents: 'none',
          }} 
        />

        <div style={{
          width: 100, height: 100, borderRadius: '50%', margin: '0 auto 20px',
          background: 'linear-gradient(135deg, #D4AF37, #F5D76E)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 40, fontWeight: 800, color: '#0B0B0B',
          fontFamily: 'var(--font-heading)',
          border: '4px solid rgba(212,175,55,0.4)',
          position: 'relative',
          boxShadow: '0 0 30px rgba(212,175,55,0.2)',
        }}>
          {user.photoURL ? (
            <img src={user.photoURL} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
          ) : (
            (user.displayName || user.email || 'U')[0].toUpperCase()
          )}
          {hasIndianInterest && (
            <div title="Indian Cinema Fan" style={{
              position: 'absolute', bottom: -2, right: -2, background: '#0B0B0B',
              borderRadius: '50%', width: 28, height: 28, display: 'flex',
              alignItems: 'center', justifyContent: 'center', border: '2px solid #D4AF37',
              fontSize: 14,
            }}>
              🇮🇳
            </div>
          )}
        </div>

        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 26, fontWeight: 800, marginBottom: 6, letterSpacing: '-0.02em' }}>
          {user.displayName || 'CINEXA Voyager'}
        </h2>
        <p style={{ color: 'var(--color-text-dim)', fontSize: 14, display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center', marginBottom: 20 }}>
          <Mail size={14} /> {user.email}
        </p>

        {hasIndianInterest && (
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '6px 14px', borderRadius: 20, background: 'rgba(212,175,55,0.1)',
            border: '1px solid rgba(212,175,55,0.2)', color: 'var(--color-gold)',
            fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em',
            marginBottom: 24
          }}>
            <Flame size={14} /> Cinema Enthusiast
          </div>
        )}

        {/* Stats */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 32, marginTop: 10 }}>
          {stats.map((s) => (
            <div key={s.label}>
              <p style={{ fontSize: 28, fontWeight: 800, fontFamily: 'var(--font-heading)', marginBottom: 2 }}>
                {s.count}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'center' }}>
                <span style={{ fontSize: 14 }}>{s.icon}</span>
                <span style={{ fontSize: 12, color: 'var(--color-text-dim)', fontWeight: 500 }}>{s.label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Theme toggle */}
      <div className="glass" style={{
        borderRadius: 16, padding: '16px 20px', marginBottom: 12,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 20 }}>{isDark ? '🌙' : '☀️'}</span>
          <span style={{ fontWeight: 500 }}>{isDark ? 'Dark Mode' : 'Light Mode'}</span>
        </div>
        <button onClick={toggleTheme} style={{
          width: 52, height: 28, borderRadius: 14, border: 'none', cursor: 'pointer',
          background: isDark ? 'linear-gradient(135deg, #D4AF37, #F5D76E)' : 'rgba(0,0,0,0.2)',
          position: 'relative', transition: 'all 0.3s ease',
        }}>
          <div style={{
            width: 22, height: 22, borderRadius: '50%', background: '#fff',
            position: 'absolute', top: 3, left: isDark ? 27 : 3,
            transition: 'all 0.3s ease',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          }} />
        </button>
      </div>

      {/* Recently Viewed / Continue Watching */}
      {recentlyViewed.length > 0 && (
        <div className="glass" style={{ borderRadius: 20, padding: 24, marginBottom: 24, overflow: 'hidden' }}>
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 18, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Play size={18} color="var(--color-gold)" /> Recently Viewed
          </h3>
          <div className="scroll-row no-scrollbar" style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 10 }}>
            {recentlyViewed.map((item, i) => (
              <div key={`${item.id}-${i}`} style={{ width: 120, minWidth: 120 }}>
                <Link to={item.mediaType === 'game' ? `/game/${item.id}` : `/${item.mediaType}/${item.id}`} style={{ textDecoration: 'none' }}>
                  <div style={{ position: 'relative', aspectRatio: '2/3', borderRadius: 12, overflow: 'hidden', border: '1px solid var(--color-border)', marginBottom: 8 }}>
                    <img 
                      src={item.poster_path ? getImageUrl(item.poster_path, 'w185') : '/placeholder-poster.jpg'} 
                      alt={item.title} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                    />
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '4px 8px', background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Star size={10} color="var(--color-gold)" fill="var(--color-gold)" />
                      <span style={{ fontSize: 10, color: '#fff', fontWeight: 600 }}>{item.vote_average?.toFixed(1)}</span>
                    </div>
                  </div>
                  <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>
                    {item.title}
                  </p>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity / Searches */}
      {recentSearches.length > 0 && (
        <div className="glass" style={{ borderRadius: 20, padding: 24, marginBottom: 24 }}>
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 18, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={18} color="var(--color-gold)" /> Recent Journeys
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {recentSearches.map((s, i) => (
              <Link 
                key={i} 
                to={`/search?q=${encodeURIComponent(s)}`}
                style={{
                  padding: '8px 16px', borderRadius: 12, background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--color-border)', color: 'var(--color-text-muted)',
                  fontSize: 13, textDecoration: 'none', transition: 'all 0.2s ease',
                  display: 'flex', alignItems: 'center', gap: 6
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--color-gold)'; e.currentTarget.style.color = 'var(--color-gold)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--color-border)'; e.currentTarget.style.color = 'var(--color-text-muted)'; }}
              >
                <Search size={12} /> {s}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Discovery Pulse - Personalization display */}
      {hasIndianInterest && (
        <div className="glass" style={{ 
          borderRadius: 20, padding: 24, marginBottom: 24,
          background: 'linear-gradient(135deg, rgba(212,175,55,0.05), rgba(255,255,255,0.02))',
          borderLeft: '4px solid var(--color-gold)'
        }}>
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 18, fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Star size={18} color="var(--color-gold)" /> Discovery Pulse
          </h3>
          <p style={{ color: 'var(--color-text-dim)', fontSize: 14, lineHeight: 1.6 }}>
            We've noticed you're a fan of **Indian Cinema**. Your home feed has been curated with the latest trending movies from the region.
          </p>
        </div>
      )}

      {/* Favorite Genres Selector */}
      <div className="glass" style={{ borderRadius: 20, padding: 24, marginBottom: 24 }}>
        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 18, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Settings size={18} color="var(--color-gold)" /> Your Cinematic Tastes
        </h3>
        <p style={{ color: 'var(--color-text-dim)', fontSize: 13, marginBottom: 20 }}>
          Select your favorite genres to personalize your **Suite Score**.
        </p>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {[
            { id: 28, name: 'Action' },
            { id: 12, name: 'Adventure' },
            { id: 16, name: 'Animation' },
            { id: 35, name: 'Comedy' },
            { id: 80, name: 'Crime' },
            { id: 18, name: 'Drama' },
            { id: 14, name: 'Fantasy' },
            { id: 27, name: 'Horror' },
            { id: 878, name: 'Sci-Fi' },
            { id: 53, name: 'Thriller' }
          ].map((genre) => {
            let isSelected = false;
            let saved = [];
            try {
              saved = JSON.parse(localStorage.getItem('favGenres') || '[]');
              isSelected = saved.includes(genre.id);
            } catch (e) {
              console.error('Error parsing favGenres:', e);
            }
            
            const toggleGenre = () => {
              try {
                let newGenres;
                if (isSelected) {
                  newGenres = saved.filter(id => id !== genre.id);
                } else {
                  newGenres = [...saved, genre.id];
                }
                localStorage.setItem('favGenres', JSON.stringify(newGenres));
                window.location.reload(); 
              } catch (e) {
                console.error('Error saving favGenres:', e);
              }
            };

            return (
              <button
                key={genre.id}
                onClick={toggleGenre}
                style={{
                  padding: '8px 16px',
                  borderRadius: 20,
                  fontSize: 13,
                  fontWeight: 600,
                  border: '1px solid',
                  borderColor: isSelected ? 'var(--color-gold)' : 'var(--color-border)',
                  background: isSelected ? 'rgba(212,175,55,0.15)' : 'rgba(255,255,255,0.03)',
                  color: isSelected ? 'var(--color-gold)' : 'var(--color-text-muted)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                {genre.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Menu */}
      <div className="glass" style={{ borderRadius: 16, overflow: 'hidden', marginBottom: 24 }}>
        {menuItems.map((item, i) => (
          <Link key={item.label} to={item.path} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 14,
              padding: '16px 20px',
              borderBottom: i < menuItems.length - 1 ? '1px solid var(--color-border)' : 'none',
              transition: 'background 0.2s ease',
              cursor: 'pointer',
            }}>
              <div style={{ color: item.color }}>{item.icon}</div>
              <span style={{ flex: 1, fontWeight: 500 }}>{item.label}</span>
              <ChevronRight size={18} style={{ color: 'var(--color-text-dim)' }} />
            </div>
          </Link>
        ))}
      </div>


      {/* Logout */}
      <button onClick={handleLogout} style={{
        width: '100%', padding: 16, borderRadius: 16,
        background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)',
        color: '#F87171', fontSize: 15, fontWeight: 600,
        cursor: 'pointer', fontFamily: 'var(--font-body)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        transition: 'all 0.3s ease',
      }}>
        <LogOut size={18} /> Sign Out
      </button>

      <p style={{ textAlign: 'center', marginTop: 32, fontSize: 12, color: 'var(--color-text-dim)' }}>
        CINEXA v1.0 — Premium Entertainment Discovery
      </p>
    </motion.div>
  );
}
