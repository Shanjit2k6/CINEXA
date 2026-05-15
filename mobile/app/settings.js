import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, ScrollView, Switch } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { User, Bell, Shield, ArrowLeft, Save, Moon } from 'lucide-react-native';
import { useAuth } from '../src/context/AuthContext';
import { useTheme } from '../src/context/ThemeContext';
import { COLORS } from '../src/constants';

export default function SettingsScreen() {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [name, setName] = useState(user?.displayName || '');
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-bgPrimary">
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Header */}
      <View className="px-6 py-4 flex-row items-center gap-4">
        <TouchableOpacity 
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-white/5 border border-white/10 items-center justify-center"
        >
          <ArrowLeft size={20} color={COLORS.whiteText} />
        </TouchableOpacity>
        <Text className="text-whiteText font-heading font-bold text-2xl">Settings</Text>
      </View>

      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View className="bg-white/5 border border-white/10 rounded-[32px] p-6 mt-4 items-center">
          <View className="w-20 h-20 bg-gold rounded-full items-center justify-center border-2 border-bgPrimary mb-4">
            <Text className="text-bgPrimary font-heading font-bold text-3xl">
              {(user?.displayName || user?.email || 'U')[0].toUpperCase()}
            </Text>
          </View>
          <TouchableOpacity>
            <Text className="text-gold font-bold text-xs uppercase tracking-widest">Change Photo</Text>
          </TouchableOpacity>
        </View>

        {/* Form */}
        <View className="mt-8 gap-6">
          <View>
            <Text className="text-mutedText text-xs font-bold uppercase mb-2 ml-1">Display Name</Text>
            <View className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3">
              <TextInput 
                className="text-whiteText font-body text-base"
                value={name}
                onChangeText={setName}
                placeholder="Your Name"
                placeholderTextColor={COLORS.mutedText}
              />
            </View>
          </View>

          <View>
            <Text className="text-mutedText text-xs font-bold uppercase mb-2 ml-1">Email Address</Text>
            <View className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3 opacity-50">
              <TextInput 
                className="text-whiteText font-body text-base"
                value={user?.email}
                editable={false}
              />
            </View>
          </View>

          <View className="flex-row items-center justify-between bg-white/5 border border-white/10 rounded-2xl p-4 mt-2">
            <View className="flex-row items-center gap-3">
              <View className="w-8 h-8 bg-gold/10 items-center justify-center rounded-lg">
                <Moon size={18} color={COLORS.gold} />
              </View>
              <Text className="text-whiteText font-semibold">Dark Mode</Text>
            </View>
            <Switch 
              value={isDark} 
              onValueChange={toggleTheme}
              trackColor={{ false: '#333', true: COLORS.gold }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <TouchableOpacity 
          className="bg-gold py-4 rounded-2xl mt-12 flex-row items-center justify-center gap-2 shadow-lg"
          onPress={() => router.back()}
        >
          <Save size={20} color={COLORS.bgPrimary} />
          <Text className="text-bgPrimary font-bold text-base">Save Changes</Text>
        </TouchableOpacity>

        <View className="h-20" />
      </ScrollView>
    </SafeAreaView>
  );
}
