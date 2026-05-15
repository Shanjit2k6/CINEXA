import axios from 'axios';
import { RAWG_BASE_URL, RAWG_API_KEY } from '../constants';

const rawg = axios.create({
  baseURL: RAWG_BASE_URL,
  params: { key: RAWG_API_KEY },
});

const isMockMode = !RAWG_API_KEY || RAWG_API_KEY === 'your_rawg_api_key';

// Mock data for "Demo Mode"
const MOCK_GAMES = [

  { id: 1, name: 'Cinexa Quest', background_image: null, rating: 4.9, released: '2024-05-13', metacritic: 99, description_raw: 'An epic journey through the Cinexa universe.' },
  { id: 2, name: 'The Witcher 3: Wild Hunt', background_image: 'https://media.rawg.io/media/games/618/618c49a64e0600468305927fe1N70c5a.jpg', rating: 4.6, released: '2015-05-18', metacritic: 92, description_raw: 'The Witcher: Wild Hunt is a story-driven open world RPG set in a visually stunning fantasy universe.' },
  { id: 3, name: 'God of War (2018)', background_image: 'https://media.rawg.io/media/games/4be/4be7a6ad2c9b2ccf225DC396e98b0416.jpg', rating: 4.58, released: '2018-04-20', metacritic: 94, description_raw: 'His vengeance against the Gods of Olympus years behind him, Kratos now lives as a man in the realm of Norse Gods and monsters.' },
];

export const getPopularGames = async (page = 1, pageSize = 20) => {
  if (isMockMode) return MOCK_GAMES;
  const { data } = await rawg.get('/games', {
    params: { page, page_size: pageSize, ordering: '-rating', metacritic: '80,100' },
  });
  return data.results;
};

export const getTrendingGames = async (page = 1) => {
  if (isMockMode) return MOCK_GAMES;
  const today = new Date();
  const lastMonth = new Date(today.setMonth(today.getMonth() - 1)).toISOString().split('T')[0];
  const now = new Date().toISOString().split('T')[0];
  const { data } = await rawg.get('/games', {
    params: { page, page_size: 20, dates: `${lastMonth},${now}`, ordering: '-added' },
  });
  return data.results;
};

export const getUpcomingGames = async (page = 1) => {
  if (isMockMode) return MOCK_GAMES;
  const today = new Date().toISOString().split('T')[0];
  const future = new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0];
  const { data } = await rawg.get('/games', {
    params: { page, page_size: 20, dates: `${today},${future}`, ordering: '-added' },
  });
  return data.results;
};

export const searchGames = async (query, page = 1) => {
  if (isMockMode) return { results: MOCK_GAMES.filter(g => g.name.toLowerCase().includes(query.toLowerCase())) };
  const { data } = await rawg.get('/games', {
    params: { search: query, page, page_size: 20 },
  });
  return data;
};

export const getGameDetails = async (id) => {
  if (isMockMode) {
    return MOCK_GAMES.find(g => g.id === parseInt(id)) || MOCK_GAMES[0];
  }
  const { data } = await rawg.get(`/games/${id}`);
  return data;
};

export const getGameScreenshots = async (id) => {
  if (isMockMode) return [];
  const { data } = await rawg.get(`/games/${id}/screenshots`);
  return data.results;
};

export const getGameTrailers = async (id) => {
  if (isMockMode) return [];
  const { data } = await rawg.get(`/games/${id}/movies`);
  return data.results;
};

export const getSimilarGames = async (id) => {
  if (isMockMode) return MOCK_GAMES;
  const { data } = await rawg.get(`/games/${id}/suggested`);
  return data.results;
};

export const getGameSeries = async (id) => {
  if (isMockMode) return [];
  const { data } = await rawg.get(`/games/${id}/game-series`);
  return data.results;
};

export default rawg;

