import { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, SafeAreaView } from 'react-native';
import { Send, Sparkles, Bot, User, Film, Tv, Smile } from 'lucide-react-native';
import { Stack } from 'expo-router';
import { chatWithAssistant } from '../../src/services/openai';
import { COLORS } from '../../src/constants';

const SUGGESTIONS = [
  { text: 'Recommend a thriller movie 🎬' },
  { text: "What's the best anime of 2024? 🎌" },
  { text: "I'm feeling happy, what should I watch? 😊" },
];

export default function AssistantScreen() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  const sendMessage = async (text = input) => {
    if (!text.trim() || loading) return;

    const userMsg = { role: 'user', content: text.trim() };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput('');
    setLoading(true);

    try {
      // 1. Detection Logic (copied from web for parity)
      let resolvedMovie = null;
      let recommendations = null;
      let potentialTitle = null;
      let searchAttempted = false;
      
      const lowerText = text.toLowerCase();
      const titleMatch = text.match(/'([^']+)'/) || text.match(/"([^"]+)"/) || text.match(/movie (.+)/i) || text.match(/about (.+)/i);
      const isRecQuery = lowerText.includes('recommend') || lowerText.includes('suggest') || lowerText.includes('good') || lowerText.includes('best');
      
      if (titleMatch) {
         potentialTitle = titleMatch[1] || titleMatch[0].replace(/movie |about /i, '');
      }

      const yearMatch = text.match(/\b(20\d{2})\b/) || (messages.length > 0 && messages[messages.length-1].content.match(/\b(20\d{2})\b/));
      const year = yearMatch ? yearMatch[1] : null;
      const langMap = { tamil: 'ta', hindi: 'hi', telugu: 'te', kannada: 'kn', malayalam: 'ml' };
      let queryLang = null;
      for (const [name, code] of Object.entries(langMap)) {
        if (lowerText.includes(name)) { queryLang = code; break; }
      }

      // 2. Fetch context
      const { getIndianMovies, searchMovies } = require('../../src/services/tmdb'); // Inline import to match existin pattern if needed, though they are usually at top

      if (isRecQuery && (queryLang || lowerText.includes('movie'))) {
        const results = await getIndianMovies(1, queryLang || '', year);
        recommendations = results.slice(0, 5).map(m => ({ title: m.title, rating: m.vote_average.toFixed(1), year: (m.release_date || '').slice(0, 4) }));
      } else if (potentialTitle) {
          searchAttempted = true;
          const cleanTitle = potentialTitle.replace(/released on \d{4}/i, '').replace(/tamil movie/i, '').trim();
          const res = await searchMovies(cleanTitle);
          if (res.results?.length) {
            resolvedMovie = res.results[0];
          }
      }

      const response = await chatWithAssistant(
        newHistory.map(({ role, content }) => ({ role, content })),
        resolvedMovie,
        recommendations,
        searchAttempted ? potentialTitle : null
      );
      setMessages([...newHistory, { role: 'assistant', content: response }]);
    } catch (err) {
      setMessages([...newHistory, { role: 'assistant', content: 'I encountered an error. Please check your AI settings.' }]);
    }
    setLoading(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-bgPrimary">
      <Stack.Screen options={{ title: 'AI Assistant' }} />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View className="flex-1 px-6">
          {/* Header */}
          <View className="py-6 flex-row items-center gap-4">
            <View className="w-12 h-12 bg-gold/10 border border-gold/20 items-center justify-center rounded-2xl">
              <Sparkles size={24} color={COLORS.gold} />
            </View>
            <View>
              <Text className="text-whiteText font-heading font-bold text-2xl">CINEXA AI</Text>
              <Text className="text-mutedText text-xs">Premium Entertainment Curator</Text>
            </View>
          </View>

          <ScrollView
            ref={scrollRef}
            className="flex-1 mb-4"
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          >
            {messages.length === 0 ? (
              <View className="flex-1 items-center justify-center py-20">
                <Bot size={64} color={COLORS.gold} opacity={0.3} />
                <Text className="text-whiteText font-bold text-xl mt-6 text-center">
                  What can I help you discover?
                </Text>
                <Text className="text-mutedText text-sm text-center mt-2 mb-10 px-6">
                  Ask me for movie or TV show recommendations based on your mood or preference.
                </Text>
                
                <View className="flex-row flex-wrap justify-center gap-3">
                  {SUGGESTIONS.map((s, i) => (
                    <TouchableOpacity
                      key={i}
                      onPress={() => sendMessage(s.text)}
                      className="bg-white/5 border border-white/10 px-4 py-3 rounded-2xl"
                    >
                      <Text className="text-mutedText text-xs font-semibold">{s.text}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : (
              <View className="gap-6 pb-4">
                {messages.map((msg, i) => (
                  <View
                    key={i}
                    className={`flex-row gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.role === 'assistant' && (
                      <View className="w-8 h-8 rounded-lg bg-gold/10 items-center justify-center border border-gold/10">
                        <Sparkles size={14} color={COLORS.gold} />
                      </View>
                    )}
                    <View
                      className={`max-w-[85%] p-4 rounded-2xl ${
                        msg.role === 'user'
                          ? 'bg-gold'
                          : 'bg-white/5 border border-white/10'
                      }`}
                    >
                      <Text
                        className={`text-sm leading-6 ${
                          msg.role === 'user' ? 'text-bgPrimary font-bold' : 'text-whiteText'
                        }`}
                      >
                        {msg.content}
                      </Text>
                    </View>
                    {msg.role === 'user' && (
                      <View className="w-8 h-8 rounded-lg bg-white/5 items-center justify-center border border-white/10">
                        <User size={14} color={COLORS.mutedText} />
                      </View>
                    )}
                  </View>
                ))}
                {loading && (
                  <View className="flex-row items-center gap-2">
                    <View className="w-8 h-8 rounded-lg bg-gold/10 items-center justify-center border border-gold/10">
                      <Sparkles size={14} color={COLORS.gold} />
                    </View>
                    <View className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                      <Text className="text-mutedText text-xs">Curating response...</Text>
                    </View>
                  </View>
                )}
              </View>
            )}
          </ScrollView>

          {/* Input Area */}
          <View className="flex-row items-center gap-3 pb-8">
            <View className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-5 py-2">
              <TextInput
                className="text-whiteText font-body text-sm min-h-[44]"
                placeholder="Ask CINEXA..."
                placeholderTextColor={COLORS.mutedText}
                value={input}
                onChangeText={setInput}
                multiline
                maxHeight={100}
              />
            </View>
            <TouchableOpacity
              onPress={() => sendMessage()}
              disabled={loading || !input.trim()}
              className={`w-12 h-12 rounded-2xl items-center justify-center ${
                loading || !input.trim() ? 'bg-white/5 opacity-50' : 'bg-gold shadow-lg'
              }`}
            >
              <Send size={20} color={loading || !input.trim() ? COLORS.mutedText : COLORS.bgPrimary} />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
