import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import MediaCard from './MediaCard';
import { COLORS } from '../src/constants';

export default function ContentRow({ title, items = [], mediaType = 'movie', icon = null }) {
  if (!items || items.length === 0) return null;

  return (
    <View className="mb-8">
      <View className="flex-row items-center justify-between mb-4 px-1">
        <View className="flex-row items-center gap-2">
          {icon}
          <Text className="text-whiteText font-bold text-lg font-heading">
            {title}
          </Text>
        </View>
        <TouchableOpacity className="flex-row items-center">
          <Text className="text-gold text-xs font-semibold mr-1">See All</Text>
          <ChevronRight size={14} color={COLORS.gold} />
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="flex-row"
        contentContainerStyle={{ paddingLeft: 4 }}
      >
        {items.map((item, i) => (
          <MediaCard key={item.id || i} item={item} mediaType={mediaType} index={i} />
        ))}
      </ScrollView>
    </View>
  );
}
