import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Flame, Gamepad2, Tv, Calendar, Star } from 'lucide-react';
import HeroSlider from '../components/ui/HeroSlider';
import ContentRow from '../components/ui/ContentRow';
import { SkeletonHero, SkeletonRow } from '../components/ui/SkeletonCard';
import { getTrending, getPopular, getTopRated, getUpcoming, getAnime, getIndianMovies } from '../services/tmdb';

export default function HomePage() {
  const [heroItems, setHeroItems] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [trendingTV, setTrendingTV] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [anime, setAnime] = useState([]);
  const [indianMovies, setIndianMovies] = useState([]);
  const [hasInterest, setHasInterest] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const interest = localStorage.getItem('cinexa_indian_interest') === 'true';
    setHasInterest(interest);

    const fetchData = async () => {
      try {
        const promises = [
          getTrending('movie', 'week'),
          getTrending('tv', 'week'),
          getTopRated('movie'),
          getUpcoming(),
          getAnime(),
        ];

        if (interest) {
          promises.push(getIndianMovies(1));
        }

        const results = await Promise.allSettled(promises);

        const getVal = (r) => r.status === 'fulfilled' ? (r.value || []) : [];

        setHeroItems(getVal(results[0]).slice(0, 6));
        setTrendingMovies(getVal(results[0]));
        setTrendingTV(getVal(results[1]));
        setTopRated(getVal(results[2]));
        setUpcoming(getVal(results[3]));
        setAnime(getVal(results[4]));
        
        if (interest && results[5]) {
          setIndianMovies(getVal(results[5]));
        }
      } catch (err) {
        console.error('Failed to fetch home data:', err);
      }
      setLoading(false);
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div>
        <SkeletonHero />
        <SkeletonRow />
        <SkeletonRow />
        <SkeletonRow />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Hero Banner */}
      <HeroSlider items={heroItems} />

      {/* Content Rows */}
      <ContentRow
        title="Trending Movies"
        items={trendingMovies}
        mediaType="movie"
        icon={<TrendingUp size={22} />}
      />

      {hasInterest && indianMovies.length > 0 && (
        <ContentRow
          title="Personalized Discovery"
          items={indianMovies}
          mediaType="movie"
          icon={<Flame size={22} color="var(--color-gold)" />}
        />
      )}

      <ContentRow
        title="Trending TV Shows"
        items={trendingTV}
        mediaType="tv"
        icon={<Tv size={22} />}
      />

      <ContentRow
        title="Popular Anime"
        items={anime}
        mediaType="tv"
        icon={<Flame size={22} />}
      />

      <ContentRow
        title="Top Rated Movies"
        items={topRated}
        mediaType="movie"
        icon={<Star size={22} />}
      />

      <ContentRow
        title="Upcoming Releases"
        items={upcoming}
        mediaType="movie"
        icon={<Calendar size={22} />}
      />
    </motion.div>
  );
}
