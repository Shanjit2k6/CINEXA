import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Moon, Sun, LogIn, Bell } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { getUserNotifications, markNotificationsRead } from '../../firebase/social';

export default function Navbar() {
  const { isDark, toggleTheme } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    if (user) {
      getUserNotifications().then(setNotifications);
    }
  }, [user]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setQuery('');
      setSearchOpen(false);
    }
  };

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      width: '100%',
      padding: '16px 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      zIndex: 50,
      background: isDark
        ? 'rgba(11, 11, 11, 0.85)'
        : 'rgba(248, 247, 244, 0.85)',
      backdropFilter: 'blur(20px)',
    }}>
      {/* Logo */}
      <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{
          fontFamily: 'var(--font-heading)',
          fontWeight: 800,
          fontSize: 24,
          letterSpacing: 3,
        }}
          className="gradient-gold-text gold-text-glow"
        >
          CINEXA
        </span>
      </Link>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Search */}
        <form onSubmit={handleSearch} style={{ position: 'relative' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: searchOpen ? (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)') : 'transparent',
            borderRadius: 24,
            padding: searchOpen ? '8px 16px' : '8px',
            transition: 'all 0.3s ease',
            border: searchOpen ? '1px solid rgba(212,175,55,0.2)' : '1px solid transparent',
            width: searchOpen ? 280 : 40,
            overflow: 'hidden',
          }}>
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-text-muted)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: 0,
                flexShrink: 0,
              }}
            >
              <Search size={20} />
            </button>
            {searchOpen && (
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search movies, shows, anime..."
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: isDark ? 'var(--color-text-primary)' : 'var(--color-light-text)',
                  fontSize: 14,
                  width: '100%',
                  fontFamily: 'var(--font-body)',
                }}
              />
            )}
          </div>
        </form>

        {/* Notifications */}
        {user && (
          <div style={{ position: 'relative' }}>
            <button
              onClick={async () => {
                setNotifOpen(!notifOpen);
                if (!notifOpen && unreadCount > 0) {
                  await markNotificationsRead();
                  setNotifications(notifications.map(n => ({...n, read: true})));
                }
              }}
              style={{
                width: 40, height: 40, borderRadius: '50%',
                background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                border: '1px solid var(--color-border)',
                color: isDark ? '#F5D76E' : '#D4AF37',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.3s ease', position: 'relative'
              }}
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <div style={{ position: 'absolute', top: -2, right: -2, background: 'red', color: 'white', fontSize: 10, fontWeight: 'bold', width: 16, height: 16, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--color-bg)' }}>
                  {unreadCount}
                </div>
              )}
            </button>
            {notifOpen && (
              <div style={{
                position: 'absolute', top: 50, right: 0, width: 320, background: 'var(--color-bg-card)', 
                border: '1px solid var(--color-border)', borderRadius: 16, padding: 16, 
                boxShadow: '0 10px 40px rgba(0,0,0,0.5)', zIndex: 100
              }}>
                <h4 style={{ margin: '0 0 16px 0', fontSize: 16, borderBottom: '1px solid var(--color-border)', paddingBottom: 8 }}>Notifications</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 300, overflowY: 'auto' }}>
                  {notifications.length === 0 ? (
                    <p style={{ color: 'var(--color-text-muted)', fontSize: 13, textAlign: 'center', margin: 0 }}>No notifications yet.</p>
                  ) : (
                    notifications.map(n => (
                      <Link key={n.id} to={n.link} onClick={() => setNotifOpen(false)} style={{ textDecoration: 'none', color: 'var(--color-text-primary)' }}>
                        <div style={{ padding: 12, background: n.read ? 'transparent' : 'rgba(212,175,55,0.05)', borderRadius: 12, border: '1px solid var(--color-border)' }}>
                          <p style={{ margin: 0, fontSize: 13 }}>{n.message}</p>
                          <span style={{ fontSize: 11, color: 'var(--color-text-dim)', marginTop: 4, display: 'block' }}>
                            {n.createdAt?.toDate ? new Date(n.createdAt.toDate()).toLocaleDateString() : 'Just now'}
                          </span>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
            border: '1px solid var(--color-border)',
            color: isDark ? '#F5D76E' : '#D4AF37',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s ease',
          }}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* User avatar or login */}
        {user ? (
          <Link to="/profile" style={{ textDecoration: 'none' }}>
            <div style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #D4AF37, #F5D76E)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 16,
              fontWeight: 700,
              color: '#0B0B0B',
              cursor: 'pointer',
              border: '2px solid rgba(212,175,55,0.3)',
              fontFamily: 'var(--font-heading)',
              overflow: 'hidden'
            }}>
              {user.photoURL ? (
                <img src={user.photoURL} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                (user.displayName || user.email || 'U')[0].toUpperCase()
              )}
            </div>
          </Link>
        ) : (
          <Link to="/login" style={{ textDecoration: 'none' }}>
            <button className="btn-gold" style={{
              padding: '8px 20px',
              borderRadius: 24,
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}>
              <LogIn size={16} />
              Sign In
            </button>
          </Link>
        )}
      </div>
    </header>
  );
}
