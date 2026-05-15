import Constants from 'expo-constants';

export const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
export const TMDB_API_KEY = Constants.expoConfig?.extra?.tmdbApiKey || '';
export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export const RAWG_BASE_URL = 'https://api.rawg.io/api';
export const RAWG_API_KEY = Constants.expoConfig?.extra?.rawgApiKey || '';

export const OPENAI_API_KEY = Constants.expoConfig?.extra?.openaiApiKey || '';
export const YOUTUBE_API_KEY = Constants.expoConfig?.extra?.youtubeApiKey || '';

export const COLORS = {
  bgPrimary: '#0B0B0B',
  bgSecondary: '#121212',
  gold: '#D4AF37',
  goldSoft: '#F5D76E',
  whiteText: '#F5F5F5',
  mutedText: '#B8B8B8',
};

export const MOVIE_GENRES = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy',
  80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family',
  14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music',
  9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 10770: 'TV Movie',
  53: 'Thriller', 10752: 'War', 37: 'Western',
};
