import React, { useRef, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../theme';
import { Press } from './UI';

const LEN = 4;
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

type Props = {
  title: string;
  subtitle?: string;
  /** Kembalikan false jika PIN salah (akan bergetar). */
  onComplete: (pin: string) => boolean | void;
};

export default function PinPad({ title, subtitle, onComplete }: Props) {
  const buf = useRef('');
  const [count, setCount] = useState(0);
  const shake = useRef(new Animated.Value(0)).current;

  const doShake = () =>
    Animated.sequence([
      Animated.timing(shake, { toValue: 12, duration: 50, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -12, duration: 50, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 8, duration: 50, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -8, duration: 50, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();

  const press = (k: string) => {
    if (k === 'del') {
      buf.current = buf.current.slice(0, -1);
      setCount(buf.current.length);
      return;
    }
    if (buf.current.length >= LEN) return;
    buf.current += k;
    setCount(buf.current.length);
    if (buf.current.length === LEN) {
      const entered = buf.current;
      setTimeout(() => {
        const res = onComplete(entered);
        if (res === false) doShake();
        buf.current = '';
        setCount(0);
      }, 120);
    }
  };

  return (
    <View style={{ alignItems: 'center', paddingHorizontal: 24 }}>
      <View
        style={{
          width: 64, height: 64, borderRadius: 32, backgroundColor: C.primarySoft,
          alignItems: 'center', justifyContent: 'center', marginBottom: 16,
        }}
      >
        <Ionicons name="lock-closed" size={30} color={C.primary} />
      </View>
      <Text style={{ fontSize: 20, fontWeight: '800', color: C.text }}>{title}</Text>
      {!!subtitle && <Text style={{ color: C.sub, marginTop: 4, textAlign: 'center' }}>{subtitle}</Text>}

      <Animated.View style={{ flexDirection: 'row', gap: 16, marginVertical: 28, transform: [{ translateX: shake }] }}>
        {Array.from({ length: LEN }).map((_, i) => (
          <View
            key={i}
            style={{
              width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: C.primary,
              backgroundColor: i < count ? C.primary : 'transparent',
            }}
          />
        ))}
      </Animated.View>

      <View style={{ width: 3 * 88, flexDirection: 'row', flexWrap: 'wrap' }}>
        {KEYS.map((k, i) =>
          k === '' ? (
            <View key={i} style={{ width: 88, height: 88 }} />
          ) : (
            <View key={i} style={{ width: 88, height: 88, alignItems: 'center', justifyContent: 'center' }}>
              <Press
                onPress={() => press(k)}
                scaleTo={0.88}
                style={{
                  width: 72, height: 72, borderRadius: 36,
                  backgroundColor: k === 'del' ? 'transparent' : '#fff',
                  borderWidth: k === 'del' ? 0 : 1, borderColor: C.border,
                  alignItems: 'center', justifyContent: 'center',
                }}
              >
                {k === 'del' ? (
                  <Ionicons name="backspace-outline" size={28} color={C.sub} />
                ) : (
                  <Text style={{ fontSize: 26, fontWeight: '700', color: C.text }}>{k}</Text>
                )}
              </Press>
            </View>
          ),
        )}
      </View>
    </View>
  );
}