import axios from 'axios';
import { YOUTUBE_API_KEY } from '../constants';

const youtube = axios.create({
  baseURL: 'https://www.googleapis.com/youtube/v3',
  params: {
    key: YOUTUBE_API_KEY,
  },
});

/**
 * Searches for a trailer on YouTube using the title and year.
 * @param {string} title 
 * @param {string} year 
 * @param {string} type ('movie' or 'tv')
 * @returns {Promise<string|null>} The YouTube video ID or null
 */
export const searchTrailer = async (title, year = '', type = 'movie') => {
  if (!YOUTUBE_API_KEY) return null;

  try {
    const query = `${title} ${year} ${type} official trailer`;
    const { data } = await youtube.get('/search', {
      params: {
        part: 'snippet',
        q: query,
        maxResults: 1,
        type: 'video',
        videoEmbeddable: 'true',
      },
    });

    return data.items?.[0]?.id?.videoId || null;
  } catch (error) {
    console.error('YouTube search error:', error);
    return null;
  }
};

export default youtube;
