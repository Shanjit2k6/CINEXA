import { useState, useEffect } from 'react';
import { View, Text, ScrollView, RefreshControl, SafeAreaView, TouchableOpacity, Image } from 'react-native';
import { Search, Bell, Sparkles, TrendingUp, Film, Tv, Gamepad2, PlayCircle } from 'lucide-react-native';
import { Stack, useRouter } from 'expo-router';
import HeroSlider from '../../components/HeroSlider';
import ContentRow from '../../components/ContentRow';
import { getTrending, getPopular, getUpcoming, getAnime } from '../../src/services/tmdb';
import { COLORS } from '../../src/constants';

export default function HomeScreen() {
  const [trending, setTrending] = useState([]);
  const [trendingTV, setTrendingTV] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [anime, setAnime] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const loadData = async () => {
    try {
      const [trM, trTV, upC, ani] = await Promise.all([
        getTrending('movie'),
        getTrending('tv'),
        getUpcoming(),
        getAnime(),
      ]);
      setTrending(trM);
      setTrendingTV(trTV);
      setUpcoming(upC);
      setAnime(ani);
    } catch (err) {
      console.error('Error loading home data:', err);
    }
  };

  useEffect(() => { loadData(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-bgPrimary">
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Premium Header */}
      <View className="px-6 py-4 flex-row items-center justify-between">
        <View>
          <Text className="text-mutedText text-xs font-semibold uppercase tracking-widest mb-1">
            Welcome to
          </Text>
          <Text className="text-whiteText font-heading font-extrabold text-2xl tracking-tighter">
            CINE<Text className="text-gold">XA</Text>
          </Text>
        </View>
        <View className="flex-row items-center gap-4">
          <TouchableOpacity 
            onPress={() => router.push('/search')}
            className="w-10 h-10 rounded-full bg-white/5 border border-white/10 items-center justify-center"
          >
            <Search size={20} color={COLORS.whiteText} />
          </TouchableOpacity>
          <TouchableOpacity className="w-10 h-10 rounded-full bg-white/5 border border-white/10 items-center justify-center">
            <Bell size={20} color={COLORS.whiteText} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.gold} />
        }
      >
        {/* Banner Hero */}
        <View className="px-4">
          <HeroSlider items={trending} />
        </View>

        {/* Content Sections */}
        <View className="px-4 pt-2">
          <ContentRow 
            title="Trending Movies" 
            items={trending} 
            mediaType="movie" 
            icon={<TrendingUp size={20} color={COLORS.gold} />} 
          />
          
          <ContentRow 
            title="Must-Watch Series" 
            items={trendingTV} 
            mediaType="tv" 
            icon={<Tv size={20} color={COLORS.gold} />} 
          />

          <ContentRow 
            title="New Releases" 
            items={upcoming} 
            mediaType="movie" 
            icon={<PlayCircle size={20} color={COLORS.gold} />} 
          />

          <ContentRow 
            title="Binge-Worthy Anime" 
            items={anime} 
            mediaType="tv" 
            icon={<Film size={20} color={COLORS.gold} />} 
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
