import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Calendar, ArrowLeft, Heart, Percent, Gamepad2, Monitor, Globe, Play } from 'lucide-react';
import { getGameDetails, getGameScreenshots, getSimilarGames, getGameSeries } from '../services/rawg';
import { calculateSuiteScore } from '../services/suitability';
import { searchTrailer } from '../services/youtube';
import ContentRow from '../components/ui/ContentRow';
import { SkeletonHero, SkeletonRow } from '../components/ui/SkeletonCard';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';

const platformIcons = {
  pc: '🖥️', playstation: '🎮', xbox: '🟢', nintendo: '🔴', mac: '🍎', linux: '🐧', ios: '📱', android: '📱', web: '🌐',
};

function getPlatformIcon(slug) {
  for (const [key, icon] of Object.entries(platformIcons)) {
    if (slug?.toLowerCase().includes(key)) return icon;
  }
  return '🎮';
}

export default function GameDetailPage() {
  const { id } = useParams();
  const [game, setGame] = useState(null);
  const [screenshots, setScreenshots] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [suiteScore, setSuiteScore] = useState({ score: 0, reason: '' });
  const [trailerKey, setTrailerKey] = useState(null);
  const [activeShot, setActiveShot] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const { user } = useAuth();

  useEffect(() => {
    setLoading(true);
    Promise.allSettled([
      getGameDetails(id),
      getGameScreenshots(id),
      getGameSeries(id),
    ]).then(([gRes, sRes, simRes]) => {
      if (gRes.status === 'fulfilled') {
        const gData = gRes.value;
        setGame(gData);
        
        // Calculate Suite Score
        const savedGenres = JSON.parse(localStorage.getItem('favGenres') || '[]');
        const scoreData = calculateSuiteScore(gData, savedGenres);
        setSuiteScore(scoreData);

        // Search for background trailer
        searchTrailer(gData.name, (gData.released || '').slice(0, 4), 'game')
          .then(setTrailerKey)
          .catch(console.error);
      }
      if (sRes.status === 'fulfilled') setScreenshots(sRes.value || []);
      if (simRes.status === 'fulfilled') setSimilar(simRes.value || []);
      setLoading(false);
    });
  }, [id]);

  // Programmatic Loop to hide end-screens/recommendations
  useEffect(() => {
    const handleMessage = (event) => {
      if (!event.origin.includes("youtube")) return;
      try {
        const data = JSON.parse(event.data);
        if (data.event === "onStateChange" && data.info === 0) {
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



  const handleWatchTrailer = () => {
    if (trailerKey) {
      setIsMuted(!isMuted);
    }
  };


  if (loading) return <div><SkeletonHero /><SkeletonRow /></div>;
  if (!game) return <div style={{ textAlign: 'center', padding: 60, color: 'var(--color-text-muted)' }}>Game not found</div>;

  const isFav = user ? isFavorite('game', game.id) : false;
  const bgImage = game.background_image || screenshots[0]?.image || '';

  const handleFavorite = () => {
    if (!user) return;
    if (isFav) removeFavorite('game', game.id);
    else addFavorite({ id: game.id, mediaType: 'game', title: game.name, background_image: game.background_image, rating: game.rating, released: game.released });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      {/* Hero */}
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
          <img src={bgImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }} />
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
      <div style={{ marginTop: -120, position: 'relative', zIndex: 10 }}>
        <Link to="/" style={{ color: 'var(--color-text-muted)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14, marginBottom: 20 }}>
          <ArrowLeft size={16} /> Back
        </Link>

        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(28px,4vw,44px)', fontWeight: 800, lineHeight: 1.1, marginBottom: 16 }}>{game.name}</h1>

        {/* Meta */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
          {game.rating > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 20, background: 'rgba(212,175,55,0.12)', border: '1px solid rgba(212,175,55,0.2)' }}>
              <Star size={16} fill="#F5D76E" color="#F5D76E" />
              <span style={{ color: '#F5D76E', fontWeight: 700, fontSize: 15 }}>{game.rating.toFixed(1)}</span>
            </div>
          )}
          {game.released && <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--color-text-muted)', fontSize: 14 }}><Calendar size={14} />{game.released}</span>}
          {game.metacritic && (
            <span style={{ padding: '4px 12px', borderRadius: 8, fontSize: 13, fontWeight: 700, background: game.metacritic >= 75 ? 'rgba(74,222,128,0.15)' : game.metacritic >= 50 ? 'rgba(251,191,36,0.15)' : 'rgba(248,113,113,0.15)', color: game.metacritic >= 75 ? '#4ADE80' : game.metacritic >= 50 ? '#FBBF24' : '#F87171', border: '1px solid currentColor' }}>
              Metacritic: {game.metacritic}
            </span>
          )}
        </div>

        {/* Platforms */}
        {game.platforms && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
            {game.platforms.map((p) => (
              <span key={p.platform.id} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 12px', borderRadius: 20, fontSize: 12, background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>
                {getPlatformIcon(p.platform.slug)} {p.platform.name}
              </span>
            ))}
          </div>
        )}

        {/* Genres */}
        {game.genres && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
            {game.genres.map((g) => (
              <span key={g.id} style={{ padding: '5px 14px', borderRadius: 20, fontSize: 12, fontWeight: 500, background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.15)', color: 'var(--color-gold-soft)' }}>{g.name}</span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 28, flexWrap: 'wrap' }}>
          {trailerKey && (
            <button 
              onClick={handleWatchTrailer} 
              className="btn-gold" 
              style={{ padding: '12px 28px', borderRadius: 30, fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <Play size={18} fill="#0B0B0B" /> {isMuted ? 'Listen Trailer' : 'Mute Trailer'}
            </button>
          )}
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

        {/* Description */}
        {game.description_raw && (
          <div style={{ marginBottom: 28 }}>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 18, fontWeight: 600, marginBottom: 10 }}>About</h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 15, lineHeight: 1.7, maxHeight: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>{game.description_raw}</p>
          </div>
        )}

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



        {/* Screenshots */}
        {screenshots.length > 0 && (
          <div style={{ marginBottom: 40 }}>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 20, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Monitor size={20} color="var(--color-gold)" /> Screenshots
            </h3>
            <div style={{ borderRadius: 16, overflow: 'hidden', marginBottom: 12, aspectRatio: '16/9' }}>
              <img src={screenshots[activeShot]?.image} alt="Screenshot" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div className="scroll-row no-scrollbar" style={{ gap: 8 }}>
              {screenshots.map((s, i) => (
                <button key={s.id} onClick={() => setActiveShot(i)} style={{
                  width: 120, minWidth: 120, height: 68, borderRadius: 8, overflow: 'hidden', cursor: 'pointer',
                  border: i === activeShot ? '2px solid #D4AF37' : '2px solid transparent', padding: 0, background: 'none', transition: 'all 0.3s ease',
                  opacity: i === activeShot ? 1 : 0.6,
                }}>
                  <img src={s.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Developer/Publisher */}
        <div style={{ display: 'flex', gap: 40, marginBottom: 40, flexWrap: 'wrap' }}>
          {game.developers?.length > 0 && (
            <div>
              <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: 14, fontWeight: 600, color: 'var(--color-text-dim)', marginBottom: 8 }}>Developer</h4>
              <p style={{ color: 'var(--color-text-primary)', fontSize: 15 }}>{game.developers.map((d) => d.name).join(', ')}</p>
            </div>
          )}
          {game.publishers?.length > 0 && (
            <div>
              <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: 14, fontWeight: 600, color: 'var(--color-text-dim)', marginBottom: 8 }}>Publisher</h4>
              <p style={{ color: 'var(--color-text-primary)', fontSize: 15 }}>{game.publishers.map((p) => p.name).join(', ')}</p>
            </div>
          )}
        </div>

        {/* Similar Games */}
        <ContentRow title="From the Same Series" items={similar} mediaType="game" icon={<Gamepad2 size={20} />} />
      </div>
    </motion.div>
  );
}
