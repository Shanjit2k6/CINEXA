import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, SafeAreaView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { Stack, useRouter, Link } from 'expo-router';
import { Mail, Lock, User, ArrowLeft } from 'lucide-react-native';
import { useAuth } from '../src/context/AuthContext';
import { COLORS } from '../src/constants';

export default function SignupScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { signup } = useAuth();
  const router = useRouter();

  const handleSignup = async () => {
    if (!name || !email || !password) return setError('Please fill in all fields');
    if (password.length < 6) return setError('Password must be at least 6 characters');
    setLoading(true);
    setError('');
    try {
      await signup(email, password, name);
      router.replace('/');
    } catch (err) {
      setError(err.message || 'Failed to create account');
    }
    setLoading(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-bgPrimary">
      <Stack.Screen options={{ headerShown: false }} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingVertical: 40 }}>
          <TouchableOpacity onPress={() => router.back()} className="mb-10 w-10 h-10 items-center justify-center bg-white/5 rounded-full">
            <ArrowLeft size={20} color="#fff" />
          </TouchableOpacity>

          <Text className="text-whiteText font-heading font-extrabold text-4xl mb-2">Create Account</Text>
          <Text className="text-mutedText text-base mb-12">Join CINEXA for personal recommendations</Text>

          {error ? (
            <View className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl mb-8">
              <Text className="text-red-400 text-sm">{error}</Text>
            </View>
          ) : null}

          <View className="gap-6">
            <View>
              <Text className="text-whiteText font-bold text-xs uppercase tracking-widest mb-3 ml-1">Full Name</Text>
              <View className="flex-row items-center bg-white/5 border border-white/10 rounded-2xl px-5 h-16">
                <User size={18} color={COLORS.mutedText} />
                <TextInput
                  className="flex-1 ml-4 text-whiteText font-body text-base"
                  placeholder="John Doe"
                  placeholderTextColor={COLORS.mutedText}
                  value={name}
                  onChangeText={setName}
                />
              </View>
            </View>

            <View>
              <Text className="text-whiteText font-bold text-xs uppercase tracking-widest mb-3 ml-1">Email Address</Text>
              <View className="flex-row items-center bg-white/5 border border-white/10 rounded-2xl px-5 h-16">
                <Mail size={18} color={COLORS.mutedText} />
                <TextInput
                  className="flex-1 ml-4 text-whiteText font-body text-base"
                  placeholder="name@example.com"
                  placeholderTextColor={COLORS.mutedText}
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>
            </View>

            <View>
              <Text className="text-whiteText font-bold text-xs uppercase tracking-widest mb-3 ml-1">Password</Text>
              <View className="flex-row items-center bg-white/5 border border-white/10 rounded-2xl px-5 h-16">
                <Lock size={18} color={COLORS.mutedText} />
                <TextInput
                  className="flex-1 ml-4 text-whiteText font-body text-base"
                  placeholder="••••••••"
                  placeholderTextColor={COLORS.mutedText}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </View>
            </View>
          </View>

          <TouchableOpacity
            onPress={handleSignup}
            disabled={loading}
            className="bg-gold h-16 rounded-2xl items-center justify-center mt-12 shadow-xl"
          >
            {loading ? (
              <ActivityIndicator color={COLORS.bgPrimary} />
            ) : (
              <Text className="text-bgPrimary font-bold text-lg">Sign Up</Text>
            )}
          </TouchableOpacity>

          <View className="flex-row items-center justify-center mt-12">
            <Text className="text-mutedText text-sm">Already have an account? </Text>
            <Link href="/login" asChild>
              <TouchableOpacity>
                <Text className="text-gold font-bold text-sm">Sign In</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
