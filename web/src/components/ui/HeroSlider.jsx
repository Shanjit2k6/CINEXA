import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Info, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { getBackdropUrl, getImageUrl } from '../../services/tmdb';

export default function HeroSlider({ items = [] }) {
  const [current, setCurrent] = useState(0);
  const slides = items.slice(0, 6);

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prev = () => {
    setCurrent((p) => (p - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [next, slides.length]);

  if (slides.length === 0) return null;

  const slide = slides[current];
  const title = slide.title || slide.name || '';
  const overview = slide.overview || '';
  const rating = slide.vote_average || 0;
  const year = (slide.release_date || slide.first_air_date || '').slice(0, 4);
  const mediaType = slide.media_type || (slide.title ? 'movie' : 'tv');
  const backdrop = getBackdropUrl(slide.backdrop_path);

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: 'clamp(400px, 60vh, 600px)',
      borderRadius: 16,
      overflow: 'hidden',
      marginBottom: 40,
    }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.7 }}
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${backdrop})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
      </AnimatePresence>

      {/* Gradient overlays */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(0deg, #0B0B0B 0%, rgba(11,11,11,0.6) 40%, rgba(11,11,11,0.2) 100%)',
      }} />
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(90deg, #0B0B0B 0%, transparent 60%)',
      }} />

      {/* Content */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 'clamp(24px, 4vw, 48px)',
        zIndex: 10,
      }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              {rating > 0 && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '4px 12px', borderRadius: 20,
                  background: 'rgba(212, 175, 55, 0.15)',
                  border: '1px solid rgba(212, 175, 55, 0.3)',
                }}>
                  <Star size={14} fill="#F5D76E" color="#F5D76E" />
                  <span style={{ color: '#F5D76E', fontWeight: 600, fontSize: 14 }}>
                    {rating.toFixed(1)}
                  </span>
                </div>
              )}
              {year && (
                <span style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>{year}</span>
              )}
            </div>

            <h1 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(28px, 4vw, 52px)',
              fontWeight: 800,
              marginBottom: 12,
              lineHeight: 1.1,
              maxWidth: 600,
            }}>
              {title}
            </h1>

            <p style={{
              color: 'var(--color-text-muted)',
              fontSize: 'clamp(14px, 1.5vw, 16px)',
              maxWidth: 500,
              lineHeight: 1.6,
              marginBottom: 24,
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}>
              {overview}
            </p>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to={`/${mediaType}/${slide.id}`} style={{ textDecoration: 'none' }}>
                <button className="btn-gold" style={{
                  padding: '12px 28px',
                  borderRadius: 30,
                  fontSize: 15,
                  display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  <Play size={18} fill="#0B0B0B" />
                  Watch Trailer
                </button>
              </Link>
              <Link to={`/${mediaType}/${slide.id}`} style={{ textDecoration: 'none' }}>
                <button className="btn-outline" style={{
                  padding: '12px 28px',
                  borderRadius: 30,
                  fontSize: 15,
                  display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  <Info size={18} />
                  Details
                </button>
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Nav arrows */}
      <div style={{
        position: 'absolute', right: 24, top: '50%',
        transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', gap: 8, zIndex: 20,
      }}>
        <button onClick={prev} style={{
          width: 40, height: 40, borderRadius: '50%',
          background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.1)',
          color: '#fff', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <ChevronLeft size={20} />
        </button>
        <button onClick={next} style={{
          width: 40, height: 40, borderRadius: '50%',
          background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.1)',
          color: '#fff', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Dots */}
      <div style={{
        position: 'absolute', bottom: 20, right: 'clamp(24px, 4vw, 48px)',
        display: 'flex', gap: 8, zIndex: 20,
      }}>
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            style={{
              width: current === i ? 24 : 8,
              height: 8,
              borderRadius: 4,
              background: current === i
                ? 'linear-gradient(135deg, #D4AF37, #F5D76E)'
                : 'rgba(255,255,255,0.3)',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
            }}
          />
        ))}
      </div>
    </div>
  );
}
