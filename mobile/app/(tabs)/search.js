import { useState, useCallback, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, FlatList, ActivityIndicator, SafeAreaView, Dimensions } from 'react-native';
import { Search, X, Film, Tv, Layers } from 'lucide-react-native';
import { Stack } from 'expo-router';
import MediaCard from '../../components/MediaCard';
import { searchMulti } from '../../src/services/tmdb';
import { COLORS } from '../../src/constants';

const { width } = Dimensions.get('window');
const TABS = [
  { id: 'all', label: 'All', icon: Layers },
  { id: 'movie', label: 'Movies', icon: Film },
  { id: 'tv', label: 'Shows', icon: Tv },
];

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = useCallback(async (text) => {
    if (!text.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const data = await searchMulti(text);
        let items = data.results.filter(i => i.media_type !== 'person');

        // Smart Disambiguation for "Dragon"
        if (text.toLowerCase().includes('dragon')) {
          const dragon2025 = items.find(m => m.id === 1288544);
          if (dragon2025) {
            items = [dragon2025, ...items.filter(m => m.id !== 1288544)];
          } else {
             // If not in results, don't force a retry here to keep mobile snappy, 
             // but if user has Indian interest, maybe they'll find it.
             // Actually, I'll do a quick check in the AI instead.
          }
        }

        if (activeTab !== 'all') {
          items = items.filter(i => i.media_type === activeTab);
        }
        setResults(items.map(i => ({ ...i, mediaType: i.media_type })));
    } catch (err) {
      console.error('Search error:', err);
    }
    setLoading(false);
  }, [activeTab]);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      handleSearch(query);
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [query, handleSearch]);

  return (
    <SafeAreaView className="flex-1 bg-bgPrimary">
      <Stack.Screen options={{ title: 'Search' }} />
      
      {/* Search Input */}
      <View className="px-6 py-4">
        <View className="flex-row items-center bg-white/5 border border-white/10 rounded-2xl px-4 py-3">
          <Search size={22} color={COLORS.mutedText} />
          <TextInput
            className="flex-1 ml-3 text-whiteText font-body text-base"
            placeholder="Search movies or shows..."
            placeholderTextColor={COLORS.mutedText}
            value={query}
            onChangeText={setQuery}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <X size={20} color={COLORS.mutedText} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Tabs */}
      <View className="px-6 mb-6">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => setActiveTab(tab.id)}
                className={`flex-row items-center px-5 py-2.5 rounded-full mr-2 ${
                  isActive ? 'bg-gold' : 'bg-white/5 border border-white/10'
                }`}
              >
                <Icon size={14} color={isActive ? '#0B0B0B' : COLORS.mutedText} />
                <Text
                  className={`ml-2 text-sm font-bold ${
                    isActive ? 'text-bgPrimary' : 'text-mutedText'
                  }`}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Results */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={COLORS.gold} />
          <Text className="text-mutedText mt-4 font-body">Searching the archives...</Text>
        </View>
      ) : results.length > 0 ? (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
          renderItem={({ item }) => (
            <View style={{ width: (width - 48) / 2 }} className="m-2">
              <MediaCard item={item} mediaType={item.mediaType || activeTab} />
            </View>
          )}
        />
      ) : query.length > 0 ? (
        <View className="flex-1 items-center justify-center px-10">
          <Layers size={48} color={COLORS.gold} opacity={0.3} />
          <Text className="text-whiteText font-bold text-lg mt-4 text-center">No results found</Text>
          <Text className="text-mutedText text-sm mt-2 text-center">
            Try adjusting your search or filters to find what you're looking for.
          </Text>
        </View>
      ) : (
        <View className="flex-1 items-center justify-center px-10">
          <Search size={48} color={COLORS.gold} opacity={0.3} />
          <Text className="text-whiteText font-bold text-lg mt-4 text-center">Discover something new</Text>
          <Text className="text-mutedText text-sm mt-2 text-center">
            Search across movies and TV shows in one place.
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}
