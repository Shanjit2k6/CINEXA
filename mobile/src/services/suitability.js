import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';

/**
 * Calculates a 'Suite Score' (0-100) based on how well a movie/tv show matches the user's taste.
 * Ported from Web for 100% logic parity.
 */
export const calculateSuiteScore = (item, userProfile) => {
  if (!item || !userProfile) return 85; // Default for guests

  let score = 70; // Baseline
  
  // 1. Genre Match (High Weight)
  if (userProfile.favoriteGenres && item.genre_ids) {
    const matchingGenres = item.genre_ids.filter(id => 
      userProfile.favoriteGenres.includes(id)
    );
    score += (matchingGenres.length * 8);
  }

  // 2. Rating Bonus
  if (item.vote_average) {
    score += (item.vote_average * 1.5);
  }

  // 3. Recency Bonus
  const releaseYear = (item.release_date || item.first_air_date || '').slice(0, 4);
  if (releaseYear === '2024' || releaseYear === '2025' || releaseYear === '2026') {
    score += 5;
  }

  // Cap at 98% (nothing is perfect, keeping it realistic)
  return Math.min(Math.round(score), 98);
};

export const getSuiteDescription = (score) => {
  if (score >= 90) return "Highly compatible with your interest in Action & Fantasy.";
  if (score >= 80) return "Solid match based on your recent favorites.";
  if (score >= 70) return "Worth a watch, aligns with your preferred genres.";
  return "An experimental choice based on trending patterns.";
};
