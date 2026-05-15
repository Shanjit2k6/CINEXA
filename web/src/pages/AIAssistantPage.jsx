import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Bot, User, Sparkles, Film, Tv, Smile } from 'lucide-react';
import { searchMulti, getIndianMovies, searchMovies } from '../services/tmdb';
import { calculateSuiteScore } from '../services/suitability';
import { chatWithAssistant } from '../services/openai';

const SUGGESTIONS = [
  { text: 'Recommend a thriller movie 🎬', icon: <Film size={14} /> },
  { text: "What's the best Tamil movie of 2024? 🎬", icon: <Film size={14} /> },
  { text: "Suggest some good Hindi movies 🇮🇳", icon: <Sparkles size={14} /> },
  { text: 'Top 5 sci-fi movies of all time 🚀', icon: <Film size={14} /> },
  { text: "Best anime of 2024 🎌", icon: <Tv size={14} /> },
];

export default function AIAssistantPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text = input) => {
    if (!text.trim() || loading) return;

    const userMsg = { role: 'user', content: text.trim() }; 
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput('');
    setLoading(true);

    try {
      // 1. Title/Content Detection
      let resolvedMovie = null;
      let recommendations = null;
      let potentialTitle = null;
      let searchAttempted = false;
      
      const lowerText = text.toLowerCase();
      const titleMatch = text.match(/'([^']+)'/) || text.match(/"([^"]+)"/) || text.match(/movie (.+)/i) || text.match(/about (.+)/i);
      const isRecQuery = lowerText.includes('recommend') || lowerText.includes('suggest') || lowerText.includes('good') || lowerText.includes('best');
      
      if (titleMatch) {
         potentialTitle = titleMatch[1] || titleMatch[0].replace(/movie |about /i, '');
      } else if (messages.length > 0 && !isRecQuery) {
        const lastUserText = messages.filter(m => m.role === 'user').pop()?.content || '';
        const prevMatch = lastUserText.match(/'([^']+)'/) || lastUserText.match(/"([^"]+)"/) || lastUserText.match(/movie (.+)/i) || lastUserText.match(/about (.+)/i);
        if (prevMatch) potentialTitle = prevMatch[1] || prevMatch[0].replace(/movie |about /i, '');
      }

      const yearMatch = text.match(/\b(20\d{2})\b/) || (messages.length > 0 && messages[messages.length-1].content.match(/\b(20\d{2})\b/));
      const year = yearMatch ? yearMatch[1] : null;
      const langMap = { tamil: 'ta', hindi: 'hi', telugu: 'te', kannada: 'kn', malayalam: 'ml' };
      let queryLang = null;
      for (const [name, code] of Object.entries(langMap)) {
        if (lowerText.includes(name)) { queryLang = code; break; }
      }

      if (isRecQuery && (queryLang || lowerText.includes('movie'))) {
        const results = await getIndianMovies(1, queryLang || '', year);
        recommendations = results.slice(0, 5).map(m => ({ title: m.title, rating: m.vote_average.toFixed(1), year: (m.release_date || '').slice(0, 4) }));
      } else if (potentialTitle) {
         searchAttempted = true;
         const cleanTitle = potentialTitle.replace(/released on \d{4}/i, '').replace(/tamil movie/i, '').trim();
         
         const performFilteredSearch = async (q) => {
           // Use searchMovies for better precision on titles
           const res = await searchMovies(q);
           if (!res.results?.length) return null;
           
           if (queryLang || year) {
             const filtered = res.results.filter(m => {
               const mYear = (m.release_date || m.first_air_date || m.released || '').slice(0, 4);
               const isLangMatch = queryLang ? m.original_language === queryLang : true;
               if (queryLang && year) return isLangMatch && mYear === year;
               if (queryLang) return isLangMatch;
               if (year) return mYear === year;
               return true;
             });
             return filtered.length > 0 ? filtered[0] : null;
           }
           return res.results[0];
         };

         let bestMatch = await performFilteredSearch(cleanTitle);

         if (!bestMatch && (queryLang || year)) {
            const langName = Object.keys(langMap).find(k => langMap[k] === queryLang) || '';
            const retryQuery = `${cleanTitle} ${langName} ${year || ''}`.trim();
            bestMatch = await performFilteredSearch(retryQuery);
         }
         
         // Special case for Dragon (2025) Tamil which might be Pradeep Ranganathan's movie
         if (!bestMatch && cleanTitle.toLowerCase() === 'dragon' && queryLang === 'ta') {
           bestMatch = await performFilteredSearch("Pradeep Ranganathan Dragon");
         }

         if (bestMatch) {
           const savedGenres = JSON.parse(localStorage.getItem('favGenres') || '[]');
           const suiteScore = calculateSuiteScore(bestMatch, savedGenres);
           resolvedMovie = { ...bestMatch, suiteScore };
         }
      }

      const response = await chatWithAssistant(
        newHistory.map(({ role, content }) => ({ role, content })),
        resolvedMovie,
        recommendations,
        searchAttempted ? potentialTitle : null
      );
      const finalResponse = response || "I'm having trouble connecting to my creative brain right now. However, I'm always available to help you navigate CINEXA!";
      setMessages([...newHistory, { role: 'assistant', content: finalResponse }]);
    } catch (err) {
      console.error('AI error:', err);
      setMessages([...newHistory, { role: 'assistant', content: 'Sorry, I encountered an error. Please check your connection and try again.' }]);
    }
    setLoading(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const isAIOnline = false; // We can't easily check for real API key from here without exposing it, but the fallback handles it

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 160px)', maxHeight: 'calc(100vh - 160px)' }}
    >
      {/* Header */}
      <div style={{ marginBottom: 20, flexShrink: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 14,
            background: 'linear-gradient(135deg, rgba(212,175,55,0.2), rgba(245,215,110,0.1))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '1px solid rgba(212,175,55,0.2)',
          }}>
            <Sparkles size={22} color="#D4AF37" />
          </div>
          <div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 24, fontWeight: 700 }}>CINEXA AI</h1>
            <p style={{ color: 'var(--color-text-dim)', fontSize: 13 }}>Your premium entertainment assistant</p>
          </div>
        </div>

        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '6px 12px', borderRadius: 20,
          background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-border)',
          fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)',
          textTransform: 'uppercase', letterSpacing: 0.5
        }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#D4AF37' }}></div>
          Search Assistant Mode
        </div>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        paddingRight: 8,
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
        className="no-scrollbar"
      >
        {messages.length === 0 ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
            <Bot size={56} style={{ color: 'var(--color-gold)', opacity: 0.3, marginBottom: 20 }} />
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 22, fontWeight: 600, marginBottom: 8, textAlign: 'center' }}>
              What can I help you discover?
            </h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 14, marginBottom: 28, textAlign: 'center', maxWidth: 400 }}>
              Ask me for movie, TV show, or anime recommendations. I can help based on your mood, genre preference, or anything else!
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', maxWidth: 500 }}>
              {SUGGESTIONS.map((s, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  onClick={() => sendMessage(s.text)}
                  className="glass"
                  style={{
                    padding: '10px 16px', borderRadius: 20, fontSize: 13,
                    cursor: 'pointer', color: 'var(--color-text-muted)',
                    display: 'flex', alignItems: 'center', gap: 6,
                    fontFamily: 'var(--font-body)', transition: 'all 0.3s ease',
                  }}
                >
                  {s.icon} {s.text}
                </motion.button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              style={{
                display: 'flex',
                gap: 12,
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              }}
            >
              {msg.role === 'assistant' && (
                <div style={{
                  width: 32, height: 32, borderRadius: 10, flexShrink: 0,
                  background: 'linear-gradient(135deg, rgba(212,175,55,0.2), rgba(245,215,110,0.1))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: '1px solid rgba(212,175,55,0.15)',
                }}>
                  <Sparkles size={16} color="#D4AF37" />
                </div>
              )}
              <div style={{
                maxWidth: '75%',
                padding: '14px 18px',
                borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                background: msg.role === 'user'
                  ? 'linear-gradient(135deg, #D4AF37, #F5D76E)'
                  : 'rgba(255,255,255,0.05)',
                color: msg.role === 'user' ? '#0B0B0B' : 'var(--color-text-primary)',
                fontSize: 14,
                lineHeight: 1.7,
                border: msg.role === 'assistant' ? '1px solid var(--color-border)' : 'none',
                whiteSpace: 'pre-wrap',
              }}>
                {msg.content}
              </div>
              {msg.role === 'user' && (
                <div style={{
                  width: 32, height: 32, borderRadius: 10, flexShrink: 0,
                  background: 'rgba(255,255,255,0.06)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: '1px solid var(--color-border)',
                }}>
                  <User size={16} color="var(--color-text-muted)" />
                </div>
              )}
            </motion.div>
          ))
        )}

        {loading && (
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div style={{
              width: 32, height: 32, borderRadius: 10,
              background: 'linear-gradient(135deg, rgba(212,175,55,0.2), rgba(245,215,110,0.1))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid rgba(212,175,55,0.15)',
            }}>
              <Sparkles size={16} color="#D4AF37" />
            </div>
            <div style={{
              padding: '14px 18px', borderRadius: '18px 18px 18px 4px',
              background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-border)',
            }}>
              <div style={{ display: 'flex', gap: 6 }}>
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                    style={{ width: 8, height: 8, borderRadius: '50%', background: '#D4AF37' }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} style={{
        display: 'flex', gap: 10, marginTop: 16, flexShrink: 0,
      }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about movies, shows, or anime..."
          className="input-dark"
          style={{
            flex: 1, padding: '14px 20px', borderRadius: 16, fontSize: 14,
          }}
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="btn-gold"
          style={{
            width: 52, height: 52, borderRadius: 16,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: loading || !input.trim() ? 0.5 : 1,
            flexShrink: 0,
          }}
        >
          <Send size={20} />
        </button>
      </form>
    </motion.div>
  );
}
