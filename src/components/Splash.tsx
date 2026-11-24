import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../theme';
import { KOS_NAME } from '../config';

function Dot({ delay }: { delay: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(v, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.delay(600 - delay),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);
  return (
    <Animated.View
      style={{
        width: 10, height: 10, borderRadius: 5, backgroundColor: '#fff', marginHorizontal: 4,
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -7] }) }],
      }}
    />
  );
}

function Bubble({ size, style, duration }: { size: number; style: object; duration: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);
  return (
    <Animated.View
      style={[
        { position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: 'rgba(255,255,255,0.08)' },
        style,
        { transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] }) }] },
      ]}
    />
  );
}

export default function Splash({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const enter = useRef(new Animated.Value(0)).current;
  const ring = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const [minDone, setMinDone] = useState(false);

  useEffect(() => {
    Animated.spring(enter, { toValue: 1, friction: 5, tension: 60, useNativeDriver: true }).start();
    const loop = Animated.loop(
      Animated.timing(ring, { toValue: 1, duration: 1600, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    );
    loop.start();
    const t = setTimeout(() => setMinDone(true), 1800);
    return () => { loop.stop(); clearTimeout(t); };
  }, []);

  useEffect(() => {
    if (ready && minDone) {
      Animated.timing(fade, { toValue: 0, duration: 450, useNativeDriver: true }).start(() => onDone());
    }
  }, [ready, minDone]);

  const textOpacity = enter.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, s.wrap, { opacity: fade }]}>
      <Bubble size={260} duration={2600} style={{ top: -70, left: -90 }} />
      <Bubble size={200} duration={3200} style={{ bottom: -50, right: -60 }} />
      <Bubble size={90} duration={2200} style={{ top: '22%', right: 30 }} />

      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View
          style={[
            s.ring,
            {
              opacity: ring.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0] }),
              transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [1, 1.9] }) }],
            },
          ]}
        />
        <Animated.View
          style={[
            s.logo,
            {
              opacity: textOpacity,
              transform: [{ scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }],
            },
          ]}
        >
          <Ionicons name="business" size={50} color={C.primary} />
        </Animated.View>
      </View>

      <Animated.View
        style={{
          alignItems: 'center', marginTop: 28, opacity: textOpacity,
          transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
        }}
      >
        <Text style={s.title}>{KOS_NAME}</Text>
        <Text style={s.tagline}>Kelola kos lebih mudah</Text>
      </Animated.View>

      <View style={s.bottom}>
        <View style={{ flexDirection: 'row' }}>
          <Dot delay={0} />
          <Dot delay={150} />
          <Dot delay={300} />
        </View>
        <Text style={s.loading}>Memuat data...</Text>
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  wrap: { backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  ring: { position: 'absolute', width: 110, height: 110, borderRadius: 55, backgroundColor: '#fff' },
  logo: {
    width: 104, height: 104, borderRadius: 30, backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 10,
  },
  title: { color: '#fff', fontSize: 30, fontWeight: '800' },
  tagline: { color: '#dbeafe', fontSize: 15, marginTop: 4 },
  bottom: { position: 'absolute', bottom: 64, alignItems: 'center' },
  loading: { color: '#dbeafe', marginTop: 10, fontSize: 13 },
});