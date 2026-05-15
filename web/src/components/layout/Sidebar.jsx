import { NavLink, useLocation } from 'react-router-dom';
import { Home, Search, Heart, Bot, User } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const navItems = [
  { path: '/', label: 'Home', Icon: Home },
  { path: '/search', label: 'Search', Icon: Search },
  { path: '/favorites', label: 'Favorites', Icon: Heart },
  { path: '/assistant', label: 'AI', Icon: Bot },
  { path: '/profile', label: 'Profile', Icon: User },
];

export default function Sidebar() {
  const location = useLocation();
  const { isDark } = useTheme();

  return (
    <aside style={{
      position: 'fixed',
      left: 0,
      top: 0,
      bottom: 0,
      width: 80,
      background: isDark ? 'rgba(18, 18, 18, 0.95)' : 'rgba(248, 247, 244, 0.95)',
      backdropFilter: 'blur(20px)',
      borderRight: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      paddingTop: 24,
      zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{
        marginBottom: 40,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}>
        <span style={{
          fontFamily: 'var(--font-heading)',
          fontWeight: 800,
          fontSize: 18,
          letterSpacing: 2,
        }}
          className="gradient-gold-text"
        >
          CX
        </span>
      </div>

      {/* Nav Items */}
      <nav style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        flex: 1,
      }}>
        {navItems.map(({ path, label, Icon }) => {
          const isActive = location.pathname === path || 
            (path !== '/' && location.pathname.startsWith(path));

          return (
            <NavLink
              key={path}
              to={path}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                padding: '12px 16px',
                borderRadius: 12,
                textDecoration: 'none',
                color: isActive ? '#D4AF37' : 'var(--color-text-muted)',
                background: isActive ? 'rgba(212,175,55,0.08)' : 'transparent',
                transition: 'all 0.3s ease',
                position: 'relative',
              }}
            >
              {isActive && (
                <div style={{
                  position: 'absolute',
                  left: -4,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 3,
                  height: 20,
                  borderRadius: 4,
                  background: 'linear-gradient(180deg, #D4AF37, #F5D76E)',
                }} />
              )}
              <Icon size={22} />
              <span style={{ fontSize: 10, fontWeight: isActive ? 600 : 400 }}>
                {label}
              </span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
