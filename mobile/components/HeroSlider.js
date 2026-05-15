import { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, Image, ScrollView, Dimensions, Pressable, TouchableOpacity } from 'react-native';
import { Link } from 'expo-router';

import { Play, Info, Star } from 'lucide-react-native';
import { getBackdropUrl } from '../src/services/tmdb';
import { COLORS } from '../src/constants';

const { width } = Dimensions.get('window');

export default function HeroSlider({ items = [] }) {
  const [current, setCurrent] = useState(0);
  const scrollRef = useRef(null);
  const slides = items.slice(0, 6);

  const onScroll = (event) => {
    const slide = Math.round(event.nativeEvent.contentOffset.x / width);
    if (slide !== current) setCurrent(slide);
  };

  if (slides.length === 0) return null;

  return (
    <View className="relative w-full h-[450] mb-8 rounded-3xl overflow-hidden shadow-2xl">
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        className="w-full h-full"
      >
        {slides.map((item, i) => {
          const backdrop = getBackdropUrl(item.backdrop_path);
          const title = item.title || item.name || '';
          const rating = item.vote_average || 0;
          const mediaType = item.media_type || (item.title ? 'movie' : 'tv');

          return (
            <View key={item.id} style={{ width }} className="relative h-full">
              <Image
                source={{ uri: backdrop }}
                className="w-full h-full"
                resizeMode="cover"
              />
              
              {/* Gradients */}
              <View 
                className="absolute inset-0"
                style={{ 
                  backgroundColor: 'rgba(11, 11, 11, 0.4)',
                }}
              />
              <View 
                className="absolute inset-0"
                style={{
                  background: 'linear-gradient(0deg, #0B0B0B 0%, rgba(11,11,11,0) 60%)',
                }}
              >
                {/* Fallback for linear gradient in native if not using a dedicated library - common to use two colors overlay */}
                <View className="absolute bottom-0 left-0 right-0 h-1/2 bg-black/60" />
              </View>

              {/* Content */}
              <View className="absolute bottom-0 left-0 right-0 p-6 z-10">
                <View className="flex-row items-center gap-3 mb-3">
                  {rating > 0 && (
                    <View className="flex-row items-center bg-gold/10 border border-gold/30 px-3 py-1.5 rounded-full">
                      <Star size={14} fill={COLORS.gold} color={COLORS.gold} />
                      <Text className="text-goldSoft font-bold text-sm ml-2">
                        {rating.toFixed(1)}
                      </Text>
                    </View>
                  )}
                  <Text className="text-mutedText text-sm">
                    {mediaType.toUpperCase()}
                  </Text>
                </View>

                <Text className="text-whiteText font-heading font-extrabold text-3xl mb-4 leading-tight">
                  {title}
                </Text>

                <View className="flex-row gap-3">
                  <Link href={`/${mediaType}/${item.id}`} asChild>
                    <TouchableOpacity className="flex-row items-center bg-gold px-6 py-3 rounded-full">
                      <Play size={18} fill="#0B0B0B" color="#0B0B0B" />
                      <Text className="text-bgPrimary font-bold ml-2">Watch Trailer</Text>
                    </TouchableOpacity>
                  </Link>
                  <Link href={`/${mediaType}/${item.id}`} asChild>
                    <TouchableOpacity className="flex-row items-center bg-white/10 border border-white/20 px-6 py-3 rounded-full">
                      <Info size={18} color="#fff" />
                      <Text className="text-whiteText font-bold ml-2">Details</Text>
                    </TouchableOpacity>
                  </Link>
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Pagination Dots */}
      <View className="absolute bottom-4 right-6 flex-row gap-2">
        {slides.map((_, i) => (
          <View
            key={i}
            className={`h-2 rounded-full ${current === i ? 'w-6 bg-gold' : 'w-2 bg-white/30'}`}
          />
        ))}
      </View>
    </View>
  );
}
