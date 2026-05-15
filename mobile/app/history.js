import { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, SafeAreaView, Dimensions } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Clock, ArrowLeft, Trash2 } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MediaCard from '../components/MediaCard';
import { COLORS } from '../src/constants';

const { width } = Dimensions.get('window');

export default function HistoryScreen() {
  const [history, setHistory] = useState([]);
  const router = useRouter();

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const saved = await AsyncStorage.getItem('recentlyViewed');
      if (saved) {
        const parsed = JSON.parse(saved);
        setHistory(parsed.filter(item => item.mediaType !== 'game'));
      }
    } catch (err) {
      console.error('Error loading history:', err);
    }
  };

  const clearHistory = async () => {
    try {
      await AsyncStorage.setItem('recentlyViewed', '[]');
      setHistory([]);
    } catch (err) {
      console.error('Error clearing history:', err);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-bgPrimary">
      <Stack.Screen options={{ title: 'Watch History', headerShown: false }} />
      
      {/* Header */}
      <View className="px-6 py-4 flex-row items-center justify-between">
        <View className="flex-row items-center gap-4">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full bg-white/5 border border-white/10 items-center justify-center"
          >
            <ArrowLeft size={20} color={COLORS.whiteText} />
          </TouchableOpacity>
          <Text className="text-whiteText font-heading font-bold text-2xl">History</Text>
        </View>
        {history.length > 0 && (
          <TouchableOpacity onPress={clearHistory}>
            <Trash2 size={20} color="#F87171" />
          </TouchableOpacity>
        )}
      </View>

      {history.length > 0 ? (
        <FlatList
          data={history}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          numColumns={2}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
          renderItem={({ item }) => (
            <View style={{ width: (width - 48) / 2 }} className="m-2">
              <MediaCard item={item} mediaType={item.mediaType} />
            </View>
          )}
        />
      ) : (
        <View className="flex-1 items-center justify-center px-10">
          <Clock size={64} color={COLORS.gold} opacity={0.2} />
          <Text className="text-whiteText font-bold text-xl mt-6 text-center">No history found</Text>
          <Text className="text-mutedText text-sm text-center mt-2 px-6">
            Your recently viewed movies and shows will appear here.
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}
