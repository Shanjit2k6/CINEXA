import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

export default function SplashPage() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 500);
    const t2 = setTimeout(() => setPhase(2), 1800);
    const t3 = setTimeout(() => setPhase(3), 2800);
    const t4 = setTimeout(() => navigate('/', { replace: true }), 3600);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [navigate]);

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: '#0B0B0B',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    }}>
      {/* Ambient glow */}
      <div style={{
        position: 'absolute',
        width: 400,
        height: 400,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(212,175,55,0.08) 0%, transparent 70%)',
        animation: 'pulseGold 3s ease-in-out infinite',
      }} />

      {/* Particles */}
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          initial={{
            x: Math.random() * window.innerWidth - window.innerWidth / 2,
            y: Math.random() * window.innerHeight,
            opacity: 0,
            scale: 0,
          }}
          animate={{
            y: -200,
            opacity: [0, 0.6, 0],
            scale: [0, Math.random() * 0.5 + 0.2, 0],
          }}
          transition={{
            duration: Math.random() * 3 + 2,
            delay: Math.random() * 2,
            repeat: Infinity,
          }}
          style={{
            position: 'absolute',
            width: 4,
            height: 4,
            borderRadius: '50%',
            background: '#D4AF37',
          }}
        />
      ))}

      <div style={{ textAlign: 'center', zIndex: 10 }}>
        {/* Logo line */}
        <AnimatePresence>
          {phase >= 0 && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 80, opacity: 1 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              style={{
                height: 2,
                background: 'linear-gradient(90deg, transparent, #D4AF37, transparent)',
                margin: '0 auto 24px',
              }}
            />
          )}
        </AnimatePresence>

        {/* CINEXA text */}
        <AnimatePresence>
          {phase >= 1 && (
            <motion.h1
              initial={{ opacity: 0, y: 20, letterSpacing: '0.5em' }}
              animate={{ opacity: 1, y: 0, letterSpacing: '0.3em' }}
              exit={{ opacity: 0, scale: 1.1 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(40px, 10vw, 72px)',
                fontWeight: 800,
                marginBottom: 12,
              }}
              className="gradient-gold-text gold-text-glow"
            >
              CINEXA
            </motion.h1>
          )}
        </AnimatePresence>

        {/* Tagline */}
        <AnimatePresence>
          {phase >= 2 && (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              style={{
                color: 'var(--color-text-muted)',
                fontSize: 16,
                letterSpacing: '0.15em',
                fontWeight: 300,
              }}
            >
              PREMIUM ENTERTAINMENT DISCOVERY
            </motion.p>
          )}
        </AnimatePresence>

        {/* Loading bar */}
        <AnimatePresence>
          {phase >= 2 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{
                marginTop: 32,
                width: 120,
                height: 2,
                background: 'rgba(255,255,255,0.08)',
                borderRadius: 2,
                margin: '32px auto 0',
                overflow: 'hidden',
              }}
            >
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '200%' }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                style={{
                  width: '50%',
                  height: '100%',
                  background: 'linear-gradient(90deg, transparent, #D4AF37, transparent)',
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Fade out overlay */}
      <AnimatePresence>
        {phase >= 3 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            style={{
              position: 'absolute',
              inset: 0,
              background: '#0B0B0B',
              zIndex: 100,
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
