import { Tabs } from 'expo-router';
import { Home, Search, Heart, Bot, User } from 'lucide-react-native';
import { View, Text } from 'react-native';

function TabBarIcon({ Icon, color, focused, label }) {
  return (
    <View className="items-center justify-center pt-2">
      <Icon size={24} color={color} strokeWidth={focused ? 2.5 : 1.5} />
      <Text style={{ color, fontSize: 10, marginTop: 4, fontWeight: focused ? '600' : '400' }}>
        {label}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: 'rgba(18, 18, 18, 0.95)',
          borderTopWidth: 1,
          borderTopColor: 'rgba(255, 255, 255, 0.08)',
          height: 85,
          paddingBottom: 25,
          position: 'absolute',
        },
        tabBarActiveTintColor: '#D4AF37',
        tabBarInactiveTintColor: '#B8B8B8',
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon Icon={Home} color={color} focused={focused} label="Home" />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon Icon={Search} color={color} focused={focused} label="Search" />
          ),
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon Icon={Heart} color={color} focused={focused} label="Favorites" />
          ),
        }}
      />
      <Tabs.Screen
        name="assistant"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon Icon={Bot} color={color} focused={focused} label="AI" />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon Icon={User} color={color} focused={focused} label="Profile" />
          ),
        }}
      />
    </Tabs>
  );
}
