/**
 * Calculates a match percentage (Suite Score) for a movie/tv show based on user preferences.
 * 
 * @param {Object} mediaData - The movie or tv data (genres, vote_average, etc.)
 * @param {Array} favoriteGenres - The user's selected favorite genre IDs
 * @returns {Object} - { score: number, reason: string }
 */
export const calculateSuiteScore = (mediaData, favoriteGenres = []) => {
  if (!mediaData) return { score: 0, reason: '' };

  const { genres = [], vote_average = 0, popularity = 0, release_date, first_air_date } = mediaData;
  const movieGenreIds = genres.map(g => g.id);

  // 1. Genre Match (60% weight)
  let genreScore = 0;
  if (favoriteGenres.length > 0) {
    const matches = movieGenreIds.filter(id => favoriteGenres.includes(id));
    genreScore = (matches.length / Math.max(movieGenreIds.length, 1)) * 60;
    // Boost if any match exists
    if (matches.length > 0) genreScore += 10; 
  } else {
    // If no favorites, give a baseline based on global popularity
    genreScore = 40;
  }

  // 2. Rating Weight (30% weight)
  const ratingScore = (vote_average / 10) * 30;

  // 3. Freshness & Popularity (10% weight)
  const year = parseInt((release_date || first_air_date || '2000').slice(0, 4));
  const yearBonus = year > 2020 ? 5 : 0;
  const popularityBonus = Math.min((popularity / 5000) * 5, 5);

  const totalScore = Math.min(Math.round(genreScore + ratingScore + yearBonus + popularityBonus), 99);

  // Generate a premium reason
  let reason = 'Based on global trending metrics and ratings.';
  if (favoriteGenres.length > 0) {
    const matchedNames = genres
      .filter(g => favoriteGenres.includes(g.id))
      .map(g => g.name);
    if (matchedNames.length > 0) {
      reason = `Highly compatible with your interest in ${matchedNames.slice(0, 2).join(' & ')}.`;
    } else {
      reason = 'A trending masterpiece that expands your cinematic horizons.';
    }
  }

  return {
    score: totalScore,
    reason,
  };
};
