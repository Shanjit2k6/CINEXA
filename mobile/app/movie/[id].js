import { useState, useEffect, useCallback } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, SafeAreaView, Dimensions, ActivityIndicator, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Star, Clock, Calendar, Play, Heart, ArrowLeft, Volume2, VolumeX, Users } from 'lucide-react-native';
import YoutubePlayer from "react-native-youtube-iframe";
import { getDetails, getImageUrl, getBackdropUrl } from '../../src/services/tmdb';
import { getTrailer } from '../../src/services/youtube';
import { calculateSuiteScore, getSuiteDescription } from '../../src/services/suitability';
import { getUserProfile } from '../../src/services/userService';
import { useFavorites } from '../../src/context/FavoritesContext';
import { useAuth } from '../../src/context/AuthContext';
import ContentRow from '../../components/ContentRow';
import SuiteScoreGauge from '../../components/SuiteScoreGauge';
import { COLORS } from '../../src/constants';

const { width, height } = Dimensions.get('window');

export default function MovieDetailScreen() {
  const { id } = useLocalSearchParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [trailerId, setTrailerId] = useState(null);
  const [isMuted, setIsMuted] = useState(true);
  const [suiteScore, setSuiteScore] = useState(85);
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const { user } = useAuth();
  const router = useRouter();

  const mediaType = 'movie'; // Forced for this file, or parsed from params

  useEffect(() => {
    setLoading(true);
    getDetails(mediaType, id)
      .then(async (details) => {
        setData(details);
        // Fetch Trailer
        const vidId = await getTrailer(details.title || details.name, mediaType);
        setTrailerId(vidId);
        
        // Calculate Suite Score
        if (user) {
          const profile = await getUserProfile(user.uid);
          setSuiteScore(calculateSuiteScore(details, profile));
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id, user]);

  if (loading) {
    return (
      <View className="flex-1 bg-bgPrimary items-center justify-center">
        <ActivityIndicator size="large" color={COLORS.gold} />
      </View>
    );
  }

  if (!data) return null;

  const title = data.title || data.name;
  const year = (data.release_date || data.first_air_date || '').slice(0, 4);
  const runtime = data.runtime ? `${Math.floor(data.runtime / 60)}h ${data.runtime % 60}m` : '';
  const isFav = user ? isFavorite(mediaType, data.id) : false;

  return (
    <View className="flex-1 bg-black">
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Cinematic Hero (Edge-to-Edge) */}
      <View style={styles.heroContainer}>
        {trailerId ? (
          <View style={styles.videoWrapper}>
            <YoutubePlayer
              height={height * 0.6}
              width={width * 1.5} // Breakout scaling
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
            source={{ uri: getBackdropUrl(data.backdrop_path) }}
            className="w-full h-full"
            resizeMode="cover"
          />
        )}
        <View className="absolute inset-0 bg-black/30" />
        <View className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-black to-transparent" />
        
        <TouchableOpacity 
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <ArrowLeft size={20} color="#fff" />
        </TouchableOpacity>

        {trailerId && (
          <TouchableOpacity 
            onPress={() => setIsMuted(!isMuted)}
            style={styles.muteButton}
          >
            {isMuted ? <VolumeX size={20} color="#fff" /> : <Volume2 size={20} color="#fff" />}
          </TouchableOpacity>
        )}

        <View className="absolute bottom-10 left-0 right-0 p-6">
          <View className="flex-row items-center gap-3 mb-2">
            <View className="bg-gold/20 px-2 py-1 rounded border border-gold/30">
              <Text className="text-goldSoft text-[10px] font-bold uppercase">{mediaType}</Text>
            </View>
            {year && <Text className="text-gray-400 text-xs">{year}</Text>}
            {runtime && <Text className="text-gray-400 text-xs">• {runtime}</Text>}
          </View>
          <Text className="text-white font-bold text-4xl leading-tight">
            {title}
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
            onPress={() => isFav ? removeFavorite(mediaType, data.id) : addFavorite({ id: data.id, mediaType, title, poster_path: data.poster_path, vote_average: data.vote_average })}
            className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl items-center justify-center"
          >
            <Heart size={24} color={isFav ? COLORS.gold : '#fff'} fill={isFav ? COLORS.gold : 'none'} />
          </TouchableOpacity>
        </View>

        {/* Suite Score & Details */}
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

          {/* Overview */}
          <Text className="text-white font-bold text-xl mb-3">The Story</Text>
          <Text className="text-gray-400 text-sm leading-6">
            {data.overview || 'No overview available.'}
          </Text>

          {/* Cast */}
          {data.credits?.cast?.length > 0 && (
            <View className="mt-8">
              <View className="flex-row items-center gap-3 mb-4">
                <Users size={20} color={COLORS.gold} />
                <Text className="text-white font-bold text-xl">Top Cast</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
                {data.credits.cast.slice(0, 10).map((person) => (
                  <View key={person.id} className="items-center mr-6 w-20">
                    <View className="w-16 h-16 rounded-full bg-white/5 border border-white/10 overflow-hidden mb-2">
                      {person.profile_path && (
                        <Image source={{ uri: getImageUrl(person.profile_path, 'w185') }} className="w-full h-full" />
                      )}
                    </View>
                    <Text className="text-white text-[10px] font-bold text-center" numberOfLines={1}>{person.name}</Text>
                    <Text className="text-gray-500 text-[8px] text-center" numberOfLines={1}>{person.character}</Text>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Similar Content */}
          <View className="mt-8">
            <ContentRow 
              title="Similar Content" 
              items={data.similar?.results} 
              mediaType={mediaType} 
            />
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
    marginLeft: -width * 0.25, // Centering the breakout
    marginTop: -height * 0.05,
    pointerEvents: 'none', // Allow touches to pass through if needed, but we handle them with overlays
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

