import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, FlatList, SafeAreaView, Dimensions } from 'react-native';
import { Heart, Film, Tv, Layers } from 'lucide-react-native';
import { Stack, Link } from 'expo-router';
import MediaCard from '../../components/MediaCard';
import { useFavorites } from '../../src/context/FavoritesContext';
import { useAuth } from '../../src/context/AuthContext';
import { COLORS } from '../../src/constants';

const { width } = Dimensions.get('window');
const TABS = [
  { id: 'all', label: 'All', icon: Layers },
  { id: 'movie', label: 'Movies', icon: Film },
  { id: 'tv', label: 'Shows', icon: Tv },
];

export default function FavoritesScreen() {
  const { favorites, loading } = useFavorites();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('all');

  if (!user) {
    return (
      <SafeAreaView className="flex-1 bg-bgPrimary items-center justify-center px-10">
        <Heart size={64} color={COLORS.gold} opacity={0.3} />
        <Text className="text-whiteText font-heading font-bold text-2xl mt-6 text-center">
          Sign in to save favorites
        </Text>
        <Text className="text-mutedText text-center mt-3 mb-8">
          Create an account to keep track of movies and shows you love.
        </Text>
        <Link href="/login" asChild>
          <TouchableOpacity className="bg-gold px-10 py-4 rounded-full">
            <Text className="text-bgPrimary font-bold text-base">Sign In</Text>
          </TouchableOpacity>
        </Link>
      </SafeAreaView>
    );
  }

  const filtered = activeTab === 'all' ? favorites : favorites.filter(f => f.mediaType === activeTab);

  return (
    <SafeAreaView className="flex-1 bg-bgPrimary">
      <Stack.Screen options={{ title: 'Favorites' }} />
      
      <View className="px-6 py-6">
        <Text className="text-whiteText font-heading font-bold text-3xl">My Favorites</Text>
      </View>

      {/* Tabs */}
      <View className="px-6 mb-6">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const count = tab.id === 'all' ? favorites.length : favorites.filter(f => f.mediaType === tab.id).length;
            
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
                  {tab.label} ({count})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {filtered.length > 0 ? (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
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
          <Heart size={48} color={COLORS.gold} opacity={0.3} />
          <Text className="text-whiteText font-bold text-lg mt-4 text-center">No favorites yet</Text>
          <Text className="text-mutedText text-sm mt-2 text-center">
            Items you save will appear here. Start exploring to build your collection!
          </Text>
          <Link href="/" asChild>
            <TouchableOpacity className="mt-8 border border-white/20 px-8 py-3 rounded-full">
              <Text className="text-whiteText font-bold">Discover Content</Text>
            </TouchableOpacity>
          </Link>
        </View>
      )}
    </SafeAreaView>
  );
}
