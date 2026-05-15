import { Link } from 'expo-router';
import { View, Text, Image, TouchableOpacity, Pressable } from 'react-native';
import { Star, Heart } from 'lucide-react-native';
import { getImageUrl } from '../src/services/tmdb';
import { useFavorites } from '../src/context/FavoritesContext';
import { useAuth } from '../src/context/AuthContext';
import { COLORS } from '../src/constants';

export default function MediaCard({ item, mediaType = 'movie', index = 0 }) {
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const { user } = useAuth();

  const title = item.title || item.name || 'Untitled';
  const image = item.poster_path
    ? getImageUrl(item.poster_path, 'w342')
    : item.background_image || null;
  const rating = item.vote_average || item.rating || 0;
  const year = (item.release_date || item.first_air_date || item.released || '').slice(0, 4);
  const id = item.id;
  const isFav = user ? isFavorite(mediaType, id) : false;

  const detailPath = `/${mediaType}/${id}`;

  const handleFavorite = () => {
    if (!user) return;
    if (isFav) {
      removeFavorite(mediaType, id);
    } else {
      addFavorite({
        id,
        mediaType,
        title,
        poster_path: item.poster_path,
        background_image: item.background_image,
        vote_average: item.vote_average,
        rating: item.rating,
        release_date: item.release_date,
        first_air_date: item.first_air_date,
        released: item.released,
      });
    }
  };

  return (
    <Link href={detailPath} asChild>
      <Pressable className="mr-4 w-40">
        <View className="relative bg-card rounded-2xl overflow-hidden border border-border pb-3">
          <View className="aspect-[2/3] w-full overflow-hidden">
            {image ? (
              <Image
                source={{ uri: image }}
                className="w-full h-full"
                resizeMode="cover"
              />
            ) : (
              <View className="w-full h-full bg-bgSecondary items-center justify-center">
                <Text className="text-whiteText opacity-30 text-xs">No Image</Text>
              </View>
            )}
            
            {/* Rating Badge */}
            {rating > 0 && (
              <View className="absolute top-2 left-2 flex-row items-center bg-black/70 px-2 py-1 rounded-full">
                <Star size={10} fill={COLORS.gold} color={COLORS.gold} />
                <Text className="text-goldSoft text-[10px] font-bold ml-1">
                  {rating.toFixed(1)}
                </Text>
              </View>
            )}

            {/* Favorite Button */}
            {user && (
              <TouchableOpacity
                onPress={handleFavorite}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 items-center justify-center"
              >
                <Heart
                  size={14}
                  color={isFav ? COLORS.gold : '#fff'}
                  fill={isFav ? COLORS.gold : 'none'}
                />
              </TouchableOpacity>
            )}
          </View>

          <View className="px-2 pt-2">
            <Text 
              className="text-whiteText font-bold text-xs" 
              numberOfLines={1}
            >
              {title}
            </Text>
            {year && (
              <Text className="text-mutedText text-[10px] mt-1">{year}</Text>
            )}
          </View>
        </View>
      </Pressable>
    </Link>
  );
}
