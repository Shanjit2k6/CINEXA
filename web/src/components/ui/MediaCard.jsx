import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Heart, Play, Globe } from 'lucide-react';
import { getImageUrl } from '../../services/tmdb';
import { getLanguageName } from '../../utils/language';
import { useFavorites } from '../../context/FavoritesContext';
import { useAuth } from '../../context/AuthContext';

export default function MediaCard({ item, mediaType = 'movie', index = 0 }) {
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const { user } = useAuth();

  const title = item.title || item.name || item.original_title || 'Untitled';
  const image = item.poster_path
    ? getImageUrl(item.poster_path, 'w342')
    : item.background_image || '/placeholder-poster.jpg';
  const rating = item.vote_average || item.rating || 0;
  const year = (item.release_date || item.first_air_date || item.released || '').slice(0, 4);
  const lang = item.original_language || '';
  const id = item.id;
  const isFav = user ? isFavorite(mediaType, id) : false;

  const detailPath = `/${mediaType}/${id}`;

  const handleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    if (isFav) {
      removeFavorite(mediaType, id);
    } else {
      addFavorite({
        id,
        mediaType,
        title,
        poster_path: item.poster_path,
        background_image: item.background_image,
        vote_average: item.vote_average,
        rating: item.rating,
        release_date: item.release_date,
        first_air_date: item.first_air_date,
        released: item.released,
        original_language: item.original_language,
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="media-card"
    >
      <Link to={detailPath} style={{ textDecoration: 'none', color: 'inherit' }}>
        <div style={{
          position: 'relative',
          width: '100%',
          borderRadius: '12px',
          overflow: 'hidden',
          background: 'var(--color-bg-card)',
          border: '1px solid var(--color-border)',
        }}>
          {/* Image */}
          <div style={{ position: 'relative', aspectRatio: '2/3', overflow: 'hidden' }}>
            <img
              src={image}
              alt={title}
              loading="lazy"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transition: 'transform 0.4s ease',
              }}
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
            {/* Overlay */}
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(0deg, rgba(11,11,11,0.9) 0%, transparent 50%)',
              opacity: 0,
              transition: 'opacity 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
              className="card-overlay"
            >
              <div style={{
                width: 48, height: 48, borderRadius: '50%',
                background: 'linear-gradient(135deg, #D4AF37, #F5D76E)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Play size={20} fill="#0B0B0B" color="#0B0B0B" />
              </div>
            </div>
            {/* Favorite button */}
            {user && (
              <button
                onClick={handleFavorite}
                style={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: 'rgba(0,0,0,0.6)',
                  backdropFilter: 'blur(10px)',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.3s ease',
                  zIndex: 5,
                }}
              >
                <Heart
                  size={16}
                  color={isFav ? '#D4AF37' : '#fff'}
                  fill={isFav ? '#D4AF37' : 'none'}
                />
              </button>
            )}
            {/* Rating */}
            {rating > 0 && (
              <div style={{
                position: 'absolute',
                top: 8,
                left: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                padding: '3px 8px',
                borderRadius: 20,
                background: 'rgba(0,0,0,0.7)',
                backdropFilter: 'blur(10px)',
                fontSize: 12,
                fontWeight: 600,
                color: '#F5D76E',
                zIndex: 4,
              }}>
                <Star size={12} fill="#F5D76E" color="#F5D76E" />
                {rating.toFixed(1)}
              </div>
            )}
            
            {/* Language Badge */}
            {lang && (
              <div style={{
                position: 'absolute',
                bottom: 8,
                left: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                padding: '3px 8px',
                borderRadius: 20,
                background: 'rgba(0,0,0,0.6)',
                backdropFilter: 'blur(10px)',
                fontSize: 10,
                fontWeight: 700,
                color: '#fff',
                textTransform: 'uppercase',
                letterSpacing: 0.5,
                zIndex: 4,
                border: '1px solid rgba(255,255,255,0.1)',
              }}>
                <Globe size={10} style={{ opacity: 0.8 }} />
                {getLanguageName(lang)}
              </div>
            )}
          </div>
          {/* Info */}
          <div style={{ padding: '10px 12px 14px' }}>
            <h3 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 14,
              fontWeight: 600,
              marginBottom: 4,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              color: 'var(--color-text-primary)',
            }}>
              {title}
            </h3>
            {year && (
              <p style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{year}</p>
            )}
          </div>
        </div>
      </Link>
      <style>{`
        .media-card:hover .card-overlay { opacity: 1 !important; }
        .media-card:hover img { transform: scale(1.05); }
      `}</style>
    </motion.div>
  );
}
