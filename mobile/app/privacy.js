import { View, Text, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Shield, Lock, Eye, FileText, ArrowLeft, ChevronRight } from 'lucide-react-native';
import { COLORS } from '../src/constants';

function PrivacyItem({ icon: Icon, title, content, color }) {
  return (
    <View className="bg-white/5 border border-white/10 rounded-3xl p-6 mb-4">
      <View className="flex-row items-center gap-4 mb-3">
        <View className="w-10 h-10 items-center justify-center rounded-2xl" style={{ backgroundColor: `${color}10` }}>
          <Icon size={20} color={color} />
        </View>
        <Text className="text-whiteText font-bold text-lg">{title}</Text>
      </View>
      <Text className="text-mutedText text-sm leading-6">{content}</Text>
    </View>
  );
}

export default function PrivacyScreen() {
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
        <Text className="text-whiteText font-heading font-bold text-2xl">Privacy</Text>
      </View>

      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        <View className="py-6 items-center">
          <View className="w-20 h-20 bg-gold/10 border border-gold/20 items-center justify-center rounded-[32px] mb-4">
            <Shield size={40} color={COLORS.gold} />
          </View>
          <Text className="text-whiteText font-bold text-xl text-center">Your privacy matters</Text>
          <Text className="text-mutedText text-sm text-center mt-2 px-4">
            We use advanced encryption to keep your cinematic journey private and secure.
          </Text>
        </View>

        <View className="mt-4">
          <PrivacyItem 
            icon={Lock} 
            title="Encrypted Data" 
            content="All your personal information and watch patterns are end-to-end encrypted on our secure servers."
            color="#4ADE80"
          />
          <PrivacyItem 
            icon={Eye} 
            title="Full Control" 
            content="Manage your visibility settings and choose exactly what data you share with the CINEXA AI."
            color="#60A5FA"
          />
          <PrivacyItem 
            icon={FileText} 
            title="Transparency" 
            content="Our clear data policies ensure you always know exactly how your information is being used to personalize your experience."
            color="#A78BFA"
          />
        </View>

        <View className="bg-white/5 border border-white/10 rounded-3xl p-6 mt-4 mb-20">
          <Text className="text-whiteText font-bold text-base mb-4">Quick Actions</Text>
          <TouchableOpacity className="flex-row items-center justify-between py-2">
            <Text className="text-mutedText text-sm">Download My Data</Text>
            <ChevronRight size={16} color={COLORS.mutedText} />
          </TouchableOpacity>
          <View className="h-[1] bg-white/5 my-3" />
          <TouchableOpacity className="flex-row items-center justify-between py-2">
            <Text className="text-red-400 text-sm font-semibold">Delete Account</Text>
            <ChevronRight size={16} color="#F87171" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
