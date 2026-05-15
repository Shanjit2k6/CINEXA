import { useState, useEffect } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, SafeAreaView, Dimensions, ActivityIndicator, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Star, Calendar, ArrowLeft, Heart, Volume2, VolumeX, Monitor, Gamepad2 } from 'lucide-react-native';
import YoutubePlayer from "react-native-youtube-iframe";
import { getGameDetails, getGameScreenshots, getGameSeries } from '../../src/services/rawg';
import { getTrailer } from '../../src/services/youtube';
import { calculateSuiteScore, getSuiteDescription } from '../../src/services/suitability';
import { getUserProfile } from '../../src/services/userService';
import { useFavorites } from '../../src/context/FavoritesContext';
import { useAuth } from '../../src/context/AuthContext';
import ContentRow from '../../components/ContentRow';
import SuiteScoreGauge from '../../components/SuiteScoreGauge';
import { COLORS } from '../../src/constants';

const { width, height } = Dimensions.get('window');

export default function GameDetailScreen() {
  const { id } = useLocalSearchParams();
  const [data, setData] = useState(null);
  const [screenshots, setScreenshots] = useState([]);
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trailerId, setTrailerId] = useState(null);
  const [isMuted, setIsMuted] = useState(true);
  const [suiteScore, setSuiteScore] = useState(88);
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    setLoading(true);
    Promise.all([
      getGameDetails(id),
      getGameScreenshots(id),
      getGameSeries && getGameSeries(id).catch(() => []), 
    ]).then(async ([details, images, related]) => {
      setData(details);
      setScreenshots(images);
      setSeries(related || []);

      // Fetch Trailer
      const vidId = await getTrailer(details.name, 'game');
      setTrailerId(vidId);

      // Suite Score
      if (user) {
        const profile = await getUserProfile(user.uid);
        setSuiteScore(calculateSuiteScore({ ...details, genre_ids: details.genres?.map(g => g.id) }, profile));
      }
    }).catch(console.error).finally(() => setLoading(false));
  }, [id, user]);

  if (loading) {
    return (
      <View className="flex-1 bg-bgPrimary items-center justify-center">
        <ActivityIndicator size="large" color={COLORS.gold} />
      </View>
    );
  }

  if (!data) return null;

  const isFav = user ? isFavorite('game', data.id) : false;

  return (
    <View className="flex-1 bg-black">
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Cinematic Hero */}
      <View style={styles.heroContainer}>
        {trailerId ? (
          <View style={styles.videoWrapper}>
            <YoutubePlayer
              height={height * 0.6}
              width={width * 1.5}
              play={true}
              videoId={trailerId}
              mute={isMuted}
              initialPlayerParams={{
                loop: true,
                controls: false,
                modestbranding: true,
                rel: false,
              }}
            />
          </View>
        ) : (
          <Image
            source={{ uri: data.background_image }}
            className="w-full h-full"
            resizeMode="cover"
          />
        )}
        <View className="absolute inset-0 bg-black/30" />
        <View className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-black to-transparent" />
        
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={20} color="#fff" />
        </TouchableOpacity>

        {trailerId && (
          <TouchableOpacity onPress={() => setIsMuted(!isMuted)} style={styles.muteButton}>
            {isMuted ? <VolumeX size={20} color="#fff" /> : <Volume2 size={20} color="#fff" />}
          </TouchableOpacity>
        )}

        <View className="absolute bottom-10 left-0 right-0 p-6">
          <View className="flex-row items-center gap-3 mb-2">
            <View className="bg-gold/20 px-2 py-1 rounded border border-gold/30">
              <Text className="text-goldSoft text-[10px] font-bold uppercase">GAME</Text>
            </View>
            {data.released && <Text className="text-gray-400 text-xs">{data.released.slice(0, 4)}</Text>}
          </View>
          <Text className="text-white font-bold text-4xl leading-tight">
            {data.name}
          </Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }} className="bg-black">
        {/* Action Bar */}
        <View className="flex-row items-center gap-4 px-6 -mt-4">
          <TouchableOpacity 
            onPress={() => setIsMuted(!isMuted)}
            className="flex-1 flex-row items-center justify-center bg-gold py-4 rounded-2xl shadow-lg"
          >
            {isMuted ? <Volume2 size={20} color={COLORS.bgPrimary} /> : <VolumeX size={20} color={COLORS.bgPrimary} />}
            <Text className="text-bgPrimary font-bold ml-3 text-base">
              {isMuted ? 'Unmute Trailer' : 'Mute Trailer'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => isFav ? removeFavorite('game', data.id) : addFavorite({ id: data.id, mediaType: 'game', title: data.name, background_image: data.background_image, rating: data.rating })}
            className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl items-center justify-center"
          >
            <Heart size={24} color={isFav ? COLORS.gold : '#fff'} fill={isFav ? COLORS.gold : 'none'} />
          </TouchableOpacity>
        </View>

        {/* Suite Score */}
        <View className="px-6 mt-8">
          <View className="flex-row items-center gap-6 mb-8">
            <SuiteScoreGauge score={suiteScore} size={80} />
            <View className="flex-1">
              <Text className="text-gold font-bold text-xs uppercase tracking-widest mb-1">Suite Score</Text>
              <Text className="text-gray-400 text-sm leading-5">
                {getSuiteDescription(suiteScore)}
              </Text>
            </View>
          </View>

          {/* About */}
          <Text className="text-white font-bold text-xl mb-3">About</Text>
          <Text className="text-gray-400 text-sm leading-6">
            {data.description_raw || 'No description available.'}
          </Text>

          {/* Screenshots */}
          {screenshots.length > 0 && (
            <View className="mt-8">
              <View className="flex-row items-center gap-3 mb-4">
                <Monitor size={20} color={COLORS.gold} />
                <Text className="text-white font-bold text-xl">Screenshots</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
                {screenshots.map((s) => (
                  <View key={s.id} className="mr-4 w-[280] h-[157] rounded-2xl overflow-hidden border border-white/10">
                    <Image source={{ uri: s.image }} className="w-full h-full" />
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Same Series */}
          <View className="mt-8">
            <ContentRow title="From the Same Series" items={series} mediaType="game" />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  heroContainer: {
    width: '100%',
    height: height * 0.45,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  videoWrapper: {
    width: width * 1.5,
    height: height * 0.6,
    marginLeft: -width * 0.25,
    marginTop: -height * 0.05,
    pointerEvents: 'none',
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    padding: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    zIndex: 10,
  },
  muteButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    padding: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    zIndex: 10,
  }
});

