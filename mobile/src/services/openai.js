import { OPENAI_API_KEY } from '../constants';

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

const callOpenAI = async (messages, maxTokens = 500) => {
  if (!OPENAI_API_KEY) {
    return 'AI features require an OpenAI API key. Add your key to app.json.';
  }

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

  const data = await response.json();
  return data.choices?.[0]?.message?.content || 'Sorry, I could not generate a response.';
};

export const getAISummary = async (title, type = 'movie') => {
  const messages = [
    {
      role: 'system',
      content: `You are a premium entertainment critic. Provide a concise, engaging 2-3 sentence summary of the ${type}. Be insightful and eloquent.`,
    },
    {
      role: 'user',
      content: `Summarize "${title}" — what makes it worth watching/playing? Keep it under 80 words.`,
    },
  ];
  return callOpenAI(messages, 150);
};

export const chatWithAssistant = async (chatHistory) => {
  const systemMessage = {
    role: 'system',
    content: `You are CINEXA AI — a premium, knowledgeable entertainment assistant. You help users discover movies, TV shows, and anime. You are conversational, insightful, and enthusiastic about entertainment. Keep responses concise but engaging. Use emojis sparingly. When recommending content, explain WHY it's worth watching. Always maintain a premium, sophisticated tone matching the CINEXA brand.`,
  };

  const messages = [systemMessage, ...chatHistory];
  return callOpenAI(messages, 500);
};
