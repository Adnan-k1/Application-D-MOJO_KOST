import React, { useEffect, useRef, useState } from 'react';
import { Animated, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { StoreProvider, useStore } from './src/store';
import { LockProvider, useLock } from './src/lock';
import { C } from './src/theme';
import Splash from './src/components/Splash';
import LockScreen from './src/components/LockScreen';
import HomeScreen from './src/screens/HomeScreen';
import RoomsScreen from './src/screens/RoomsScreen';
import RoomFormScreen from './src/screens/RoomFormScreen';
import BillingScreen from './src/screens/BillingScreen';
import ComplaintsScreen from './src/screens/ComplaintsScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

type IconName = keyof typeof Ionicons.glyphMap;
const icons: Record<string, [IconName, IconName]> = {
  Beranda: ['home', 'home-outline'],
  Kamar: ['bed', 'bed-outline'],
  Tagihan: ['cash', 'cash-outline'],
  Keluhan: ['chatbubble-ellipses', 'chatbubble-ellipses-outline'],
  Pengaturan: ['settings', 'settings-outline'],
};

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: C.bg, primary: C.primary, card: '#fff', text: C.text },
};

const headerOptions = {
  headerStyle: { backgroundColor: '#fff' },
  headerTintColor: C.text,
  headerTitleStyle: { fontWeight: '800' as const },
};

/** Ikon tab yang membesar saat dipilih */
function TabIcon({
  names, color, size, focused,
}: { names: [IconName, IconName]; color: string; size: number; focused: boolean }) {
  const v = useRef(new Animated.Value(focused ? 1 : 0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: focused ? 1 : 0, friction: 4, tension: 120, useNativeDriver: true }).start();
  }, [focused]);
  return (
    <Animated.View style={{ transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] }) }] }}>
      <Ionicons name={names[focused ? 0 : 1]} size={size} color={color} />
    </Animated.View>
  );
}

function Tabs() {
  const { complaints, statusOf } = useStore();
  const newCount = complaints.filter((c) => statusOf(c.key) === 'baru').length;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...headerOptions,
        tabBarIcon: ({ color, size, focused }) => (
          <TabIcon names={icons[route.name]} color={color} size={size} focused={focused} />
        ),
        tabBarActiveTintColor: C.primary,
        tabBarInactiveTintColor: C.sub,
        tabBarLabelStyle: { fontWeight: '700', fontSize: 11 },
      })}
    >
      <Tab.Screen name="Beranda" component={HomeScreen} options={{ title: 'Beranda' }} />
      <Tab.Screen name="Kamar" component={RoomsScreen} options={{ title: 'Data Kamar' }} />
      <Tab.Screen name="Tagihan" component={BillingScreen} options={{ title: 'Tagihan Bulan Ini' }} />
      <Tab.Screen
        name="Keluhan"
        component={ComplaintsScreen}
        options={{ title: 'Keluhan Penghuni', tabBarBadge: newCount > 0 ? newCount : undefined }}
      />
      <Tab.Screen name="Pengaturan" component={SettingsScreen} options={{ title: 'Pengaturan' }} />
    </Tab.Navigator>
  );
}

function Root() {
  const { ready } = useStore();
  const { loaded, locked } = useLock();
  const [showSplash, setShowSplash] = useState(true);
  const allReady = ready && loaded;

  return (
    <View style={{ flex: 1, backgroundColor: C.primary }}>
      <StatusBar style={showSplash ? 'light' : 'dark'} />
      {allReady && (
        <NavigationContainer theme={navTheme}>
          <Stack.Navigator screenOptions={{ ...headerOptions, animation: 'slide_from_right' }}>
            <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
            <Stack.Screen name="RoomForm" component={RoomFormScreen} options={{ title: 'Kamar' }} />
          </Stack.Navigator>
        </NavigationContainer>
      )}
      {allReady && locked && <LockScreen />}
      {showSplash && <Splash ready={allReady} onDone={() => setShowSplash(false)} />}
    </View>
  );
}

export default function App() {
  return (
    <LockProvider>
      <StoreProvider>
        <Root />
      </StoreProvider>
    </LockProvider>
  );
}