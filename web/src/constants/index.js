export const TMDB_BASE_URL = import.meta.env.VITE_TMDB_BASE_URL || 'https://api.themoviedb.org/3';
export const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY || '';
export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export const RAWG_BASE_URL = import.meta.env.VITE_RAWG_BASE_URL || 'https://api.rawg.io/api';
export const RAWG_API_KEY = import.meta.env.VITE_RAWG_API_KEY || '';

export const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY || '';
export const YOUTUBE_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY || '';

export const COLORS = {
  bgPrimary: '#0B0B0B',
  bgSecondary: '#121212',
  gold: '#D4AF37',
  goldSoft: '#F5D76E',
  textPrimary: '#F5F5F5',
  textMuted: '#B8B8B8',
};

export const NAV_ITEMS = [
  { path: '/', label: 'Home', icon: 'Home' },
  { path: '/search', label: 'Search', icon: 'Search' },
  { path: '/favorites', label: 'Favorites', icon: 'Heart' },
  { path: '/assistant', label: 'AI Assistant', icon: 'Bot' },
  { path: '/profile', label: 'Profile', icon: 'User' },
];

export const MOVIE_GENRES = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy',
  80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family',
  14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music',
  9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 10770: 'TV Movie',
  53: 'Thriller', 10752: 'War', 37: 'Western',
};

export const ANIME_GENRE_IDS = [16];
