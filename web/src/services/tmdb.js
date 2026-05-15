import axios from 'axios';
import { TMDB_BASE_URL, TMDB_API_KEY, TMDB_IMAGE_BASE } from '../constants';

const tmdb = axios.create({
  baseURL: TMDB_BASE_URL,
  params: { api_key: TMDB_API_KEY },
});

export const getImageUrl = (path, size = 'w500') => {
  if (!path) return `https://via.placeholder.com/${size === 'original' ? '1280x720' : '500x750'}/121212/D4AF37?text=CINEXA`;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
};

export const getBackdropUrl = (path) => getImageUrl(path, 'original');

const isMockMode = !TMDB_API_KEY || TMDB_API_KEY === 'your_tmdb_api_key';

// Mock data for "Demo Mode"
const MOCK_RESULTS = [
  { id: 1, title: 'Cinexa Origins', name: 'Cinexa Origins', overview: 'A premium cinematic experience brought to life.', poster_path: null, backdrop_path: null, vote_average: 9.8, release_date: '2024-05-13', media_type: 'movie' },
  { id: 2, title: 'Inception', name: 'Inception', overview: 'A thief who steals corporate secrets through the use of dream-sharing technology.', poster_path: '/edv5CZvfk0KiRMnioZ60VYVkpNo.jpg', backdrop_path: '/8ZTPRkdUiMth6bk9Gv9upipreww.jpg', vote_average: 8.4, release_date: '2010-07-15', media_type: 'movie' },
  { id: 3, title: 'Interstellar', name: 'Interstellar', overview: 'The adventures of a group of explorers who make use of a newly discovered wormhole.', poster_path: '/gEU2QniE6E77NI6vCU6mu9yUE9v.jpg', backdrop_path: '/xJHax9vYv34uC4VTv96bB9u8TjX.jpg', vote_average: 8.4, release_date: '2014-11-05', media_type: 'movie' },
  { id: 4, title: 'The Dark Knight', name: 'The Dark Knight', overview: 'Batman raises the stakes in his war on crime.', poster_path: '/qJ2tW6WMUDp9QEQvTlvvSpsuofO.jpg', backdrop_path: '/nMKdUUtnkbviHT79hLo9D9MhPZp.jpg', vote_average: 8.5, release_date: '2008-07-16', media_type: 'movie' },
];

export const getTrending = async (mediaType = 'movie', timeWindow = 'week') => {

  if (isMockMode) return MOCK_RESULTS;
  const { data } = await tmdb.get(`/trending/${mediaType}/${timeWindow}`);
  return data.results;
};

export const getPopular = async (mediaType = 'movie', page = 1) => {
  if (isMockMode) return MOCK_RESULTS;
  const { data } = await tmdb.get(`/${mediaType}/popular`, { params: { page } });
  return data.results;
};

export const getTopRated = async (mediaType = 'movie', page = 1) => {
  if (isMockMode) return MOCK_RESULTS;
  const { data } = await tmdb.get(`/${mediaType}/top_rated`, { params: { page } });
  return data.results;
};

export const getUpcoming = async () => {
  if (isMockMode) return MOCK_RESULTS;
  const { data } = await tmdb.get('/movie/upcoming');
  return data.results;
};

export const getNowPlaying = async () => {
  if (isMockMode) return MOCK_RESULTS;
  const { data } = await tmdb.get('/movie/now_playing');
  return data.results;
};

export const getDetails = async (mediaType, id) => {
  if (isMockMode) {
    const item = MOCK_RESULTS.find(r => r.id === parseInt(id)) || MOCK_RESULTS[0];
    return { ...item, genres: [{ id: 1, name: 'Sci-Fi' }], runtime: 150, credits: { cast: [] }, videos: { results: [] } };
  }
  const { data } = await tmdb.get(`/${mediaType}/${id}`, {
    params: { append_to_response: 'credits,videos,similar,recommendations,watch/providers' },
  });
  return data;
};

export const searchMulti = async (query, page = 1) => {
  if (isMockMode) return { results: MOCK_RESULTS.filter(r => r.title.toLowerCase().includes(query.toLowerCase())) };
  const { data } = await tmdb.get('/search/multi', { params: { query, page } });
  return data;
};

export const searchMovies = async (query, page = 1) => {
  if (isMockMode) return { results: MOCK_RESULTS.filter(r => r.title.toLowerCase().includes(query.toLowerCase())) };
  const { data } = await tmdb.get('/search/movie', { params: { query, page } });
  return data;
};

export const searchTV = async (query, page = 1) => {
  if (isMockMode) return { results: [] };
  const { data } = await tmdb.get('/search/tv', { params: { query, page } });
  return data;
};

export const getGenres = async (mediaType = 'movie') => {
  if (isMockMode) return [{ id: 1, name: 'Action' }, { id: 2, name: 'Sci-Fi' }];
  const { data } = await tmdb.get(`/genre/${mediaType}/list`);
  return data.genres;
};

export const discoverByGenre = async (mediaType = 'movie', genreId, page = 1) => {
  if (isMockMode) return MOCK_RESULTS;
  const { data } = await tmdb.get(`/discover/${mediaType}`, {
    params: { with_genres: genreId, page, sort_by: 'popularity.desc' },
  });
  return data.results;
};

export const getAnime = async (page = 1) => {
  if (isMockMode) return MOCK_RESULTS;
  const { data } = await tmdb.get('/discover/tv', {
    params: { with_genres: 16, with_origin_country: 'JP', page, sort_by: 'popularity.desc' },
  });
  return data.results;
};

export const getIndianMovies = async (page = 1, language = '', year = null) => {
  if (isMockMode) return MOCK_RESULTS;
  const params = {
    with_origin_country: 'IN',
    page,
    sort_by: 'popularity.desc',
  };
  if (language) {
    params.with_original_language = language;
  }
  if (year) {
    params.primary_release_year = year;
  }
  const { data } = await tmdb.get('/search/movie', {
    params: {
      ...params,
      query: language === 'ta' ? 'Tamil' : language === 'hi' ? 'Hindi' : 'Indian',
    }
  });
  
  // Actually, for "best X of Y", discover is better.
  const discoverParams = { ...params };
  delete discoverParams.query;
  const { data: discoverData } = await tmdb.get('/discover/movie', { params: discoverParams });
  return discoverData.results;
};

export default tmdb;

