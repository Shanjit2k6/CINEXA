import { NavLink, useLocation } from 'react-router-dom';
import { Home, Search, Heart, Bot, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

const navItems = [
  { path: '/', label: 'Home', Icon: Home },
  { path: '/search', label: 'Search', Icon: Search },
  { path: '/favorites', label: 'Favorites', Icon: Heart },
  { path: '/assistant', label: 'AI', Icon: Bot },
  { path: '/profile', label: 'Profile', Icon: User },
];

export default function BottomNav() {
  const location = useLocation();
  const { isDark } = useTheme();

  return (
    <nav style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      height: 72,
      background: isDark ? 'rgba(18, 18, 18, 0.95)' : 'rgba(248, 247, 244, 0.95)',
      backdropFilter: 'blur(30px)',
      borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-around',
      zIndex: 100,
      paddingBottom: 'env(safe-area-inset-bottom, 0px)',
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
              padding: '8px 16px',
              textDecoration: 'none',
              color: isActive ? '#D4AF37' : 'var(--color-text-muted)',
              transition: 'color 0.3s ease',
              position: 'relative',
            }}
          >
            {isActive && (
              <motion.div
                layoutId="bottomNavIndicator"
                style={{
                  position: 'absolute',
                  top: -1,
                  width: 24,
                  height: 3,
                  borderRadius: 4,
                  background: 'linear-gradient(90deg, #D4AF37, #F5D76E)',
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
            )}
            <Icon size={22} strokeWidth={isActive ? 2.5 : 1.5} />
            <span style={{ fontSize: 10, fontWeight: isActive ? 600 : 400 }}>
              {label}
            </span>
          </NavLink>
        );
      })}
    </nav>
  );
}
