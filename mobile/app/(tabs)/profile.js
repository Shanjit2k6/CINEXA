import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, Image } from 'react-native';
import { User, Mail, Heart, Clock, Settings, Shield, ChevronRight, LogOut, Moon, Sun } from 'lucide-react-native';
import { Stack, Link, useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { useTheme } from '../../src/context/ThemeContext';
import { useFavorites } from '../../src/context/FavoritesContext';
import { COLORS } from '../../src/constants';

function MenuItem({ icon: Icon, label, path, color }) {
  return (
    <Link href={path} asChild>
      <TouchableOpacity className="flex-row items-center bg-white/5 border-b border-white/5 px-6 py-5">
        <View className="w-8 h-8 items-center justify-center rounded-lg" style={{ backgroundColor: `${color}10` }}>
          <Icon size={18} color={color} />
        </View>
        <Text className="flex-1 ml-4 text-whiteText font-semibold text-base">{label}</Text>
        <ChevronRight size={18} color={COLORS.mutedText} />
      </TouchableOpacity>
    </Link>
  );
}

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { favorites } = useFavorites();
  const router = useRouter();

  if (!user) {
    return (
      <SafeAreaView className="flex-1 bg-bgPrimary items-center justify-center px-10">
        <User size={64} color={COLORS.gold} opacity={0.3} />
        <Text className="text-whiteText font-heading font-bold text-2xl mt-6 text-center">
          Experience CINEXA Premium
        </Text>
        <Text className="text-mutedText text-center mt-3 mb-8">
          Sign in to access your profile, favorites, and personalized recommendations.
        </Text>
        <Link href="/login" asChild>
          <TouchableOpacity className="bg-gold px-10 py-4 rounded-full">
            <Text className="text-bgPrimary font-bold text-base">Get Started</Text>
          </TouchableOpacity>
        </Link>
      </SafeAreaView>
    );
  }

  const handleLogout = async () => {
    try {
      await logout();
      router.replace('/');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const stats = [
    { label: 'Movies', count: favorites.filter(f => f.mediaType === 'movie').length },
    { label: 'TV Shows', count: favorites.filter(f => f.mediaType === 'tv').length },
  ];

  return (
    <SafeAreaView className="flex-1 bg-bgPrimary">
      <Stack.Screen options={{ title: 'Profile' }} />
      <ScrollView showsVerticalScrollIndicator={false}>
        
        {/* Profile Card */}
        <View className="mx-6 mt-8 p-8 bg-white/5 border border-white/10 rounded-[32px] items-center relative overflow-hidden">
          <View className="absolute top-0 left-0 right-0 h-24 bg-gold/5" />
          
          <View className="w-24 h-24 bg-gold rounded-full items-center justify-center border-4 border-bgPrimary shadow-xl z-10">
            {user.photoURL ? (
              <Image source={{ uri: user.photoURL }} className="w-full h-full rounded-full" />
            ) : (
              <Text className="text-bgPrimary font-heading font-extrabold text-4xl">
                {(user.displayName || user.email || 'U')[0].toUpperCase()}
              </Text>
            )}
          </View>

          <Text className="text-whiteText font-heading font-bold text-2xl mt-4">
            {user.displayName || 'CINEXA Voyager'}
          </Text>
          <View className="flex-row items-center gap-2 mt-1">
            <Mail size={12} color={COLORS.mutedText} />
            <Text className="text-mutedText text-xs font-body">{user.email}</Text>
          </View>

          {/* Stats */}
          <View className="flex-row justify-between w-full mt-8 border-t border-white/5 pt-6">
            {stats.map((s, i) => (
              <View key={i} className="items-center flex-1">
                <Text className="text-gold font-bold text-xl">{s.count}</Text>
                <Text className="text-mutedText text-[10px] uppercase tracking-widest">{s.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Theme Toggle */}
        <TouchableOpacity 
          onPress={toggleTheme}
          className="mx-6 mt-6 flex-row items-center justify-between p-5 bg-white/5 border border-white/10 rounded-2xl"
        >
          <View className="flex-row items-center">
            <View className="w-8 h-8 bg-white/10 items-center justify-center rounded-lg">
              {isDark ? <Moon size={18} color={COLORS.gold} /> : <Sun size={18} color="#FFD700" />}
            </View>
            <Text className="ml-4 text-whiteText font-semibold text-base">
              {isDark ? 'Dark Mode' : 'Light Mode'}
            </Text>
          </View>
          <View className={`w-12 h-6 rounded-full px-1 justify-center ${isDark ? 'bg-gold' : 'bg-white/10'}`}>
            <View className={`w-4 h-4 rounded-full bg-white ${isDark ? 'self-end' : 'self-start'}`} />
          </View>
        </TouchableOpacity>

        {/* Menu Items */}
        <View className="mx-6 mt-4 bg-white/5 border border-white/10 rounded-[32px] overflow-hidden">
          <MenuItem icon={Heart} label="My Favorites" path="/favorites" color="#F87171" />
          <MenuItem icon={Clock} label="Recently Viewed" path="/history" color="#60A5FA" />
          <MenuItem icon={Settings} label="Preferences" path="/settings" color="#A78BFA" />
          <MenuItem icon={Shield} label="Privacy & Security" path="/privacy" color="#4ADE80" />
        </View>

        {/* Logout */}
        <TouchableOpacity 
          onPress={handleLogout}
          className="mx-6 mt-6 mb-12 flex-row items-center justify-center p-5 bg-red-400/5 border border-red-400/20 rounded-2xl"
        >
          <LogOut size={18} color="#F87171" />
          <Text className="ml-3 text-red-400 font-bold text-base">Sign Out</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}
