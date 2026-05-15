import axios from 'axios';
import Constants from 'expo-constants';

const YOUTUBE_API_KEY = Constants.expoConfig?.extra?.youtubeApiKey;
const BASE_URL = 'https://www.googleapis.com/youtube/v3';

export const getTrailer = async (title, mediaType = 'movie') => {
  if (!YOUTUBE_API_KEY) return null;
  
  try {
    const query = `${title} ${mediaType} official trailer`;
    const response = await axios.get(`${BASE_URL}/search`, {
      params: {
        part: 'snippet',
        q: query,
        key: YOUTUBE_API_KEY,
        maxResults: 1,
        type: 'video',
        videoEmbeddable: 'true'
      }
    });

    return response.data.items[0]?.id?.videoId || null;
  } catch (error) {
    console.error('Error fetching trailer:', error);
    return null;
  }
};
