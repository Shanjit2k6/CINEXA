import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Clock, Calendar, Play, Heart, ArrowLeft, Sparkles, Users, Percent, Globe } from 'lucide-react';
import { getDetails, getImageUrl, getBackdropUrl } from '../services/tmdb';
import { getLanguageName } from '../utils/language';
import { calculateSuiteScore } from '../services/suitability';
import ContentRow from '../components/ui/ContentRow';
import { SkeletonHero, SkeletonRow } from '../components/ui/SkeletonCard';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';
import { MOVIE_GENRES } from '../constants';
import { searchTrailer } from '../services/youtube';


import CommentsSection from '../components/ui/CommentsSection';

export default function MovieDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [suiteScore, setSuiteScore] = useState({ score: 0, reason: '' });
  const [trailerKey, setTrailerKey] = useState(null);
  const [trailerLoading, setTrailerLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const { user } = useAuth();

  const mediaType = window.location.pathname.startsWith('/tv') ? 'tv' : 'movie';

  useEffect(() => {
    setLoading(true);
    getDetails(mediaType, id)
      .then((d) => {
        setData(d);
        setLoading(false);

        // Calculate Suite Score
        let savedGenres = [];
        try {
          savedGenres = JSON.parse(localStorage.getItem('favGenres') || '[]');
        } catch (e) {
          console.error('Error parsing favGenres:', e);
        }
        const scoreData = calculateSuiteScore(d, savedGenres);
        setSuiteScore(scoreData);

        // Track Recently Viewed
        try {
          const viewed = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
          const item = {
            id: d.id,
            mediaType,
            title: d.title || d.name,
            poster_path: d.poster_path,
            vote_average: d.vote_average,
            release_date: d.release_date,
            first_air_date: d.first_air_date,
            timestamp: new Date().getTime()
          };
          const filtered = viewed.filter(v => v.id !== d.id || v.mediaType !== mediaType);
          const updated = [item, ...filtered].slice(0, 12);
          localStorage.setItem('recentlyViewed', JSON.stringify(updated));
        } catch (e) {
          console.error('Error tracking recently viewed:', e);
        }

        // Pre-set trailer
        const tmdbTrailer = d.videos?.results?.find((v) => v.type === 'Trailer' && v.site === 'YouTube') || d.videos?.results?.[0];
        if (tmdbTrailer) setTrailerKey(tmdbTrailer.key);
      })
      .catch((err) => {
        console.error('Fetch error:', err);
        setLoading(false);
      });
  }, [id, mediaType]);

  // Programmatic Loop to hide end-screens/recommendations
  useEffect(() => {
    const handleMessage = (event) => {
      if (!event.origin.includes("youtube")) return;
      try {
        const data = JSON.parse(event.data);
        if (data.event === "onStateChange" && data.info === 0) {
          // Restart video immediately when it ends
          const frames = document.getElementsByTagName('iframe');
          for (let f of frames) {
            f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'playVideo' }), '*');
            f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'seekTo', args: [0, true] }), '*');
          }
        }
      } catch (e) {}
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);


  const handleWatchTrailer = async () => {
    if (trailerKey) {
      setIsMuted(!isMuted);
      return;
    }

    setTrailerLoading(true);
    try {
      const ytKey = await searchTrailer(data.title || data.name, (data.release_date || data.first_air_date || '').slice(0, 4), mediaType);
      if (ytKey) {
        setTrailerKey(ytKey);
        setIsMuted(false);
      } else {
        const query = encodeURIComponent(`${data.title || data.name} ${mediaType} trailer`);
        window.open(`https://www.youtube.com/results?search_query=${query}`, '_blank');
      }
    } catch (err) {
      console.error('Trailer search error:', err);
    } finally {
      setTrailerLoading(false);
    }
  };







  if (loading) return <div><SkeletonHero /><SkeletonRow /><SkeletonRow /></div>;
  if (!data) return <div style={{ textAlign: 'center', padding: 60, color: 'var(--color-text-muted)' }}>Content not found</div>;

  const title = data.title || data.name;
  const year = (data.release_date || data.first_air_date || '').slice(0, 4);
  const runtime = data.runtime ? `${Math.floor(data.runtime / 60)}h ${data.runtime % 60}m` : data.number_of_seasons ? `${data.number_of_seasons} Season${data.number_of_seasons > 1 ? 's' : ''}` : '';
  const rating = data.vote_average || 0;
  const genres = data.genres || [];
  const overview = data.overview || '';
  const backdrop = getBackdropUrl(data.backdrop_path);
  const poster = getImageUrl(data.poster_path, 'w500');
  const trailer = data.videos?.results?.find((v) => v.type === 'Trailer' && v.site === 'YouTube') || data.videos?.results?.[0];
  const cast = data.credits?.cast?.slice(0, 12) || [];
  const similar = data.similar?.results?.slice(0, 12) || [];
  const recommendations = data.recommendations?.results?.slice(0, 12) || [];
  const isFav = user ? isFavorite(mediaType, data.id) : false;

  const handleFavorite = () => {
    if (!user) return;
    if (isFav) removeFavorite(mediaType, data.id);
    else addFavorite({ id: data.id, mediaType, title, poster_path: data.poster_path, vote_average: data.vote_average, release_date: data.release_date, first_air_date: data.first_air_date });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      {/* Backdrop */}
      <div style={{ 
        position: 'relative', 
        width: '100vw', 
        left: '50%',
        right: '50%',
        marginLeft: '-50vw',
        marginRight: '-50vw',
        height: 'clamp(400px,70vh,700px)', 
        overflow: 'hidden',
        background: '#000'
      }}>
        {trailerKey ? (
          <div style={{ 
            position: 'absolute', 
            top: '50%', 
            left: '50%', 
            width: '100%', 
            height: '100%', 
            pointerEvents: 'none', 
            transform: 'translate(-50%, -50%) scale(2.0)',
            transformOrigin: 'center'
          }}>
            <iframe
              key={`${trailerKey}-${isMuted}`}
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=${isMuted ? 1 : 0}&controls=0&loop=1&playlist=${trailerKey}&modestbranding=1&rel=0&iv_load_policy=3&showinfo=0&enablejsapi=1`}
              title="Trailer"
              frameBorder="0"
              allow="autoplay; encrypted-media"
              style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 1.0 }}
            />
          </div>
        ) : (
          <img src={backdrop} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }} />
        )}
        
        <div className="gradient-dark" style={{ position: 'absolute', inset: 0, zIndex: 2, opacity: 0.7 }} />
        <div className="gradient-dark-left" style={{ position: 'absolute', inset: 0, zIndex: 2, opacity: 0.8 }} />
        <div style={{ 
          position: 'absolute', inset: 0, 
          background: 'linear-gradient(to top, var(--color-bg) 0%, transparent 100%)', 
          zIndex: 3 
        }} />
      </div>


      {/* Content */}
      <div style={{ marginTop: -180, position: 'relative', zIndex: 10, display: 'flex', gap: 32, flexWrap: 'wrap' }}>
        {/* Poster */}
        <div style={{ width: 'clamp(200px, 20vw, 280px)', flexShrink: 0 }}>
          <img src={poster} alt={title} style={{ width: '100%', borderRadius: 16, border: '1px solid var(--color-border)', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }} />
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 280, paddingTop: 40 }}>
          <Link to="/" style={{ color: 'var(--color-text-muted)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14, marginBottom: 16 }}>
            <ArrowLeft size={16} /> Back
          </Link>

          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(28px,4vw,44px)', fontWeight: 800, lineHeight: 1.1, marginBottom: 16 }}>{title}</h1>

          {/* Meta */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
            {rating > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 20, background: 'rgba(212,175,55,0.12)', border: '1px solid rgba(212,175,55,0.2)' }}>
                <Star size={16} fill="#F5D76E" color="#F5D76E" />
                <span style={{ color: '#F5D76E', fontWeight: 700, fontSize: 15 }}>{rating.toFixed(1)}</span>
              </div>
            )}
            {year && <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--color-text-muted)', fontSize: 14 }}><Calendar size={14} />{year}</span>}
            {runtime && <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--color-text-muted)', fontSize: 14 }}><Clock size={14} />{runtime}</span>}
            {data?.original_language && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--color-text-muted)', fontSize: 14 }}>
                <Globe size={14} />
                {getLanguageName(data.original_language)}
              </span>
            )}
          </div>

          {/* Genres */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
            {genres.map((g) => (
              <span key={g.id} style={{ padding: '5px 14px', borderRadius: 20, fontSize: 12, fontWeight: 500, background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>{g.name}</span>
            ))}
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 28, flexWrap: 'wrap' }}>
            <button
              onClick={handleWatchTrailer}
              className="btn-gold"
              disabled={trailerLoading}
              style={{
                padding: '12px 28px',
                borderRadius: 30,
                fontSize: 15,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                opacity: trailerLoading ? 0.7 : 1,
                cursor: trailerLoading ? 'wait' : 'pointer'
              }}
            >
              {trailerLoading ? (
                <div style={{ width: 18, height: 18, border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#0B0B0B', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              ) : (
                <Play size={18} fill="#0B0B0B" />
              )}
              {trailerLoading ? 'Searching...' : isMuted ? 'Listen Trailer' : 'Mute Trailer'}
            </button>
            {user && (
              <button 
                onClick={handleFavorite} 
                className="btn-outline" 
                style={{ padding: '12px 24px', borderRadius: 30, fontSize: 14, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', pointerEvents: 'auto' }}
              >
                <Heart size={18} fill={isFav ? '#D4AF37' : 'none'} color={isFav ? '#D4AF37' : 'currentColor'} /> {isFav ? 'Saved' : 'Add to Favorites'}
              </button>
            )}
          </div>


          {/* Overview */}
          <div style={{ marginBottom: 28 }}>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 18, fontWeight: 600, marginBottom: 10 }}>Overview</h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 15, lineHeight: 1.7 }}>{overview}</p>
          </div>

          {/* Suite Score (Sleek Minimalist) */}
          <div style={{ padding: '8px 0', marginBottom: 28, display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ position: 'relative', width: 64, height: 64, flexShrink: 0 }}>
              <svg width="64" height="64" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                <motion.circle 
                  cx="40" cy="40" r="34" fill="none" 
                  stroke="#D4AF37" strokeWidth="8" strokeLinecap="round"
                  initial={{ strokeDasharray: "0 213.6", strokeDashoffset: 0 }}
                  animate={{ strokeDasharray: `${(suiteScore.score / 100) * 213.6} 213.6` }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  transform="rotate(-90 40 40)"
                  style={{ filter: 'drop-shadow(0 0 8px rgba(212,175,55,0.4))' }}
                />
              </svg>
              <div style={{ 
                position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16, fontWeight: 800, color: '#D4AF37', fontFamily: 'var(--font-heading)'
              }}>
                {suiteScore.score}%
              </div>
            </div>

            <div style={{ flex: 1 }}>
              <h4 style={{ color: '#D4AF37', fontWeight: 700, fontSize: 13, margin: '0 0 4px 0', fontFamily: 'var(--font-heading)', textTransform: 'uppercase', letterSpacing: 1.5 }}>Suite Score</h4>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 13, fontWeight: 500, margin: 0, fontStyle: 'italic', opacity: 0.8 }}>
                "{suiteScore.reason || 'Personalized Match'}"
              </p>
            </div>
          </div>


        </div>
      </div>

      {/* Cast */}
      {cast.length > 0 && (
        <div style={{ marginTop: 40, marginBottom: 40 }}>
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 20, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={20} color="var(--color-gold)" /> Cast
          </h3>
          <div className="scroll-row no-scrollbar">
            {cast.map((member) => (
              <div key={member.id} style={{ width: 110, minWidth: 110, textAlign: 'center' }}>
                <div style={{ width: 90, height: 90, borderRadius: '50%', overflow: 'hidden', margin: '0 auto 8px', border: '2px solid var(--color-border)' }}>
                  {member.profile_path ? (
                    <img src={getImageUrl(member.profile_path, 'w185')} alt={member.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', background: 'var(--color-bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-dim)', fontSize: 24, fontFamily: 'var(--font-heading)' }}>
                      {member.name?.[0]}
                    </div>
                  )}
                </div>
                <p style={{ fontSize: 12, fontWeight: 600, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{member.name}</p>
                <p style={{ fontSize: 11, color: 'var(--color-text-dim)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{member.character}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Community Comments */}
      <CommentsSection movieId={data.id} />

      {/* Similar & Recommendations */}
      <ContentRow title="Similar" items={similar} mediaType={mediaType} />
      <ContentRow title="Recommended" items={recommendations} mediaType={mediaType} />


    </motion.div>
  );
}
