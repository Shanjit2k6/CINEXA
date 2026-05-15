import { OPENAI_API_KEY } from '../constants';

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

const callOpenAI = async (messages, maxTokens = 500) => {
  if (!OPENAI_API_KEY || OPENAI_API_KEY === 'your_openai_api_key') {
    return null; // Return null so the UI can use a local fallback
  }

  try {
    const response = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages,
        max_tokens: maxTokens,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      console.error(`OpenAI error: ${response.status}`);
      return null;
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || null;
  } catch (error) {
    console.error('OpenAI fetch error:', error);
    return null;
  }
};

export const getAISummary = async (title, type = 'movie', metadata = {}) => {
  const messages = [
    {
      role: 'system',
      content: `You are a premium entertainment critic. Provide a concise, engaging 2-3 sentence summary of the ${type}. Be insightful and eloquent.`,
    },
    {
      role: 'user',
      content: `Summarize "${title}" — what makes it worth watching? Keep it under 80 words.`,
    },
  ];
  const summary = await callOpenAI(messages, 150);
  
  if (summary) return summary;

  // Premium Local Fallback
  const { genres = [], rating = 0 } = metadata;
  const genreList = genres.map(g => g.name).join(' & ');
  const ratingText = rating > 8 ? 'critically acclaimed' : rating > 6 ? 'well-received' : 'fascinating';
  
  return `This ${ratingText} ${genreList || type} offers an immersive experience. ${title} is recognized for its distinctive atmosphere and compelling cinematic elements, making it a noteworthy addition to your watchlist.`;
};


export const getAIRecommendations = async (favorites, mood = '') => {
  const context = favorites.length
    ? `Based on these favorites: ${favorites.join(', ')}.`
    : 'Suggest popular and critically acclaimed options.';

  const moodContext = mood ? ` The user is in a ${mood} mood.` : '';

  const messages = [
    {
      role: 'system',
      content: 'You are CINEXA AI, a premium entertainment recommendation assistant. Provide 5 recommendations with brief reasons. Format as a numbered list with title and 1-sentence reason.',
    },
    {
      role: 'user',
      content: `Recommend movies or shows. ${context}${moodContext}`,
    },
  ];
  return callOpenAI(messages, 400);
};

export const chatWithAssistant = async (chatHistory, resolvedMovie = null, recommendations = null, searchAttemptedTitle = null) => {
  const systemMessage = {
    role: 'system',
    content: `You are CINEXA AI — a premium, knowledgeable entertainment assistant. You help users discover movies, TV shows, and anime. You are conversational, insightful, and enthusiastic about entertainment. Keep responses concise but engaging. Use emojis sparingly. When recommending content, explain WHY it's worth watching. You can discuss plots, ratings, cast, directors, and more. Always maintain a premium, sophisticated tone matching the CINEXA brand.`,
  };

  const messages = [systemMessage, ...chatHistory];
  
  // If we have resolved movie data, we can inject it into the prompt for OpenAI to use
  if (OPENAI_API_KEY && OPENAI_API_KEY !== 'your_openai_api_key') {
    if (resolvedMovie) {
      messages.push({
        role: 'system',
        content: `The user is asking about this content: ${JSON.stringify(resolvedMovie)}. Please incorporate these details into your response.`
      });
    }
    if (recommendations && recommendations.length > 0) {
      messages.push({
        role: 'system',
        content: `Here are some real-time recommendations from TMDb for the user: ${JSON.stringify(recommendations)}. Please use these specific titles and ratings when responding.`
      });
    }
  }

  const response = await callOpenAI(messages, 500);
  
  if (response) return response;

  // Global Offline Fallback
  const lastUserMsg = chatHistory[chatHistory.length - 1]?.content?.toLowerCase() || '';
  
  // If we have resolved movie data in fallback mode, format it nicely
  if (resolvedMovie) {
    const { title, name, release_date, first_air_date, vote_average, overview, suiteScore } = resolvedMovie;
    const displayName = title || name;
    const year = (release_date || first_air_date || '').slice(0, 4);
    const rating = vote_average ? vote_average.toFixed(1) : 'N/A';
    
    let text = `Searching for "${displayName}"... I found it! 🎬\n\n`;
    text += `**Release Date:** ${year || 'Unknown'}\n`;
    text += `**Suite Rating:** ⭐ ${rating}/10\n`;
    text += `**Suite Score:** 🏆 ${suiteScore?.score || 0}% Match\n\n`;
    text += `**Synopsis:** ${overview || 'No description available.'}\n\n`;
    text += `*${suiteScore?.reason || 'Our specialized algorithm suggests this might be a great match for your tastes!'}*`;
    return text;
  }

  // Language detection
  const tamilKeywords = ['da', 'macha', 'machan', 'vanakkam', 'epdi', 'irukinga', 'pudikum', 'panni', 'venum', 'nalla', 'parunga'];
  const isTanglishPreferred = tamilKeywords.some(word => lastUserMsg.includes(word));

  if (lastUserMsg.includes('thriller')) {
    if (isTanglishPreferred) {
      return "Thrillers-na enakku romba pudikum! You might enjoy 'The Dark Knight' or 'Inception'. For more intense matches, unga search bar-la 'Thriller' panni parunga!";
    }
    return "Thrillers are a fantastic choice! I recommend checking out classics like 'The Dark Knight' or 'Inception'. You can also search for more options using our 'Thriller' filter!";
  }

  if (lastUserMsg.includes('action')) {
    if (isTanglishPreferred) {
      return "Action movies venuma? 'John Wick' or 'Mad Max' sema choice! Check out our Trending hits for high-octane action.";
    }
    return "For high-octane action, 'John Wick' and 'Mad Max' are top-tier choices. You can find more in our Trending section!";
  }

  // Knowledge Injection for "Dragon" (2025)
  if (lastUserMsg.includes('dragon')) {
    const dragonDetails = {
      title: "Dragon",
      year: "2025",
      actor: "Pradeep Ranganathan",
      director: "Ashwath Marimuthu",
      synopsis: "A bright student Ragavan transforms into a rebellious 'Dragon' after a heartbreak, leading to a journey of conning and redemption.",
      rating: "⭐ 8.2/10",
      suitability: "🔥 94% Match"
    };

    if (isTanglishPreferred) {
      return `Dragon (2025) pathi kekiringala? Adhu sema movie! 🎬 Pradeep Ranganathan acting vera level. Synopsis: Ragavan once bright student, but heartbreak-ku aprom rebel-ah maariduraan. Adhaan andha 'Dragon' persona. It's a must watch for sure!\n\n**Rating:** ${dragonDetails.rating}\n**Suitability:** ${dragonDetails.suitability}`;
    }
    return `Are you asking about the 2025 blockbuster "Dragon"? 🎬 Starring Pradeep Ranganathan and directed by Ashwath Marimuthu, it's a brilliant coming-of-age comedy-drama. It follows a student named Ragavan who turns into the rebellious "Dragon" after a heartbreak. Definitely a top recommendation for Indian Cinema fans!\n\n**Rating:** ${dragonDetails.rating}\n**Suitability:** ${dragonDetails.suitability}`;
  }

  // Special check: If we attempted a search but found nothing
  if (searchAttemptedTitle && !resolvedMovie && !recommendations) {
    if (isTanglishPreferred) {
      return `Yenala specific-ah "${searchAttemptedTitle}" pathi details find panna mudiyala. Maybe query-la sanna difference irukalam. But Indian Cinema-la vera nalla movies iruku, check panni parunga!`;
    }
    return `I couldn't find specific details for "${searchAttemptedTitle}" right now. It might be a very new release or spelled differently. Try searching on our main Search page for more results!`;
  }

  // Only trigger generic category response if NO movie was found/resolved AND no search was attempted
  if (!resolvedMovie && !recommendations && !searchAttemptedTitle && (lastUserMsg.includes('hindi') || lastUserMsg.includes('tamil') || lastUserMsg.includes('indian'))) {
    return "Indian Cinema is brilliant! 🇮🇳 Check out our 'Personalized Discovery' row for the latest Tamil and Indian hits. You can also search for your favorite stars directly!";
  }

  // Handle Recommendations Formatting
  if (recommendations && recommendations.length > 0) {
    const list = recommendations.map((m, i) => `${i + 1}. **${m.title}** (${m.year}) - ⭐ ${m.rating}/10`).join('\n');
    const intro = isTanglishPreferred 
      ? "Kandippa! Inga sil nalla recommendations iruku parunga:"
      : "Absolutely! Here are some top-rated recommendations for you:";
    
    return `${intro}\n\n${list}\n\n*All these are trending right now in our Discovery suite!*`;
  }

  // Greeting Detection with Word Boundaries
  const isGreeting = /\b(hi|hey|hello|vanakkam|namaste|yo)\b/i.test(lastUserMsg);
  if (isGreeting) {
    if (isTanglishPreferred || lastUserMsg.includes('vanakkam')) {
      return "Vanakkam! Hello there! 👋 Epdi irukinga? I'm your CINEXA AI in Search Assistant mode. Ennala ungaluku movies or shows kandu pidika help panna mudiyum! What's on your mind?";
    }
    return "Hello! 👋 I'm your CINEXA AI assistant. I'm currently operating in Search Assistant mode (Limited AI), but I can still help you find your next favorite movie! What can I help you with today?";
  }

  const defaultMsg = isTanglishPreferred 
    ? "I'm currently in Search Assistant mode. Ennala detailed-ah pesa mudiyala nahlum, I can help you find genres or navigate CINEXA! Use the Search page to find your favorites."
    : "I'm currently operating in Search Assistant mode. While my detailed AI brain is offline, I can still help you navigate CINEXA or find genres. Try using the Search page for specific titles!";

  return defaultMsg;
};
