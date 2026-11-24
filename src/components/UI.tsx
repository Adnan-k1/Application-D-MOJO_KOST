import React, { useEffect, useRef, useState } from 'react';
import {
  Animated, Easing, Pressable, StyleProp, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, shadow } from '../theme';

export type IconName = keyof typeof Ionicons.glyphMap;

/* ---------- Animasi dasar ---------- */

/** Muncul pelan dari bawah. Beri index agar item muncul bergantian. */
export function FadeIn({
  index = 0, children, style,
}: { index?: number; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, {
      toValue: 1, duration: 420, delay: Math.min(index, 6) * 70,
      easing: Easing.out(Easing.cubic), useNativeDriver: true,
    }).start();
  }, []);
  return (
    <Animated.View
      style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] }]}
    >
      {children}
    </Animated.View>
  );
}

/** Pembungkus yang mengecil sedikit saat ditekan */
export function Press({
  onPress, children, style, wrapStyle, scaleTo = 0.96,
}: {
  onPress?: () => void; children: React.ReactNode;
  style?: StyleProp<ViewStyle>; wrapStyle?: StyleProp<ViewStyle>; scaleTo?: number;
}) {
  const v = useRef(new Animated.Value(1)).current;
  const to = (x: number) =>
    Animated.spring(v, { toValue: x, speed: 40, bounciness: 6, useNativeDriver: true }).start();
  return (
    <Pressable onPress={onPress} onPressIn={() => to(scaleTo)} onPressOut={() => to(1)} style={wrapStyle}>
      <Animated.View style={[style, { transform: [{ scale: v }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

/** Angka yang menghitung naik */
export function AnimatedNumber({ value, style }: { value: number; style?: object }) {
  const v = useRef(new Animated.Value(0)).current;
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = v.addListener(({ value: x }) => setN(Math.round(x)));
    Animated.timing(v, { toValue: value, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return () => v.removeListener(id);
  }, [value]);
  return <Text style={style}>{n}</Text>;
}

/* ---------- Komponen tampilan ---------- */

export function Card({
  children, accent, style,
}: { children: React.ReactNode; accent?: string; style?: ViewStyle }) {
  return (
    <View style={[s.card, accent ? { borderLeftWidth: 6, borderLeftColor: accent } : null, style]}>
      {children}
    </View>
  );
}

export function Pill({
  text, color, bg, icon,
}: { text: string; color: string; bg: string; icon?: IconName }) {
  return (
    <View style={[s.pill, { backgroundColor: bg }]}>
      {icon && <Ionicons name={icon} size={13} color={color} />}
      <Text style={[s.pillText, { color }]}>{text}</Text>
    </View>
  );
}

export function Avatar({
  label, icon, color = C.primary, bg = C.primarySoft,
}: { label?: string; icon?: IconName; color?: string; bg?: string }) {
  return (
    <View style={[s.avatar, { backgroundColor: bg }]}>
      {icon ? (
        <Ionicons name={icon} size={26} color={color} />
      ) : (
        <Text style={[s.avatarText, { color }]} numberOfLines={1}>{label}</Text>
      )}
    </View>
  );
}

export function Btn({
  label, onPress, icon, color = C.primary, variant = 'solid', style,
}: {
  label: string; onPress: () => void; icon?: IconName; color?: string;
  variant?: 'solid' | 'outline' | 'ghost'; style?: ViewStyle;
}) {
  const solid = variant === 'solid';
  const fg = solid ? '#fff' : color;
  return (
    <Press
      onPress={onPress}
      wrapStyle={style}
      style={[
        s.btn,
        solid ? { backgroundColor: color } : null,
        variant === 'outline' ? { borderWidth: 1.5, borderColor: color, backgroundColor: '#fff' } : null,
      ]}
    >
      {icon && <Ionicons name={icon} size={18} color={fg} />}
      <Text style={[s.btnText, { color: fg }]}>{label}</Text>
    </Press>
  );
}

export function Chip({
  text, on, onPress, icon,
}: { text: string; on: boolean; onPress: () => void; icon?: IconName }) {
  return (
    <Press
      onPress={onPress}
      scaleTo={0.93}
      style={[s.chip, on ? { backgroundColor: C.primary, borderColor: C.primary } : null]}
    >
      {icon && <Ionicons name={icon} size={15} color={on ? '#fff' : C.sub} />}
      <Text style={{ color: on ? '#fff' : C.text, fontWeight: '600' }}>{text}</Text>
    </Press>
  );
}

export function Empty({ icon, title, text }: { icon: IconName; title: string; text?: string }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);
  return (
    <FadeIn style={{ alignItems: 'center', marginTop: 56, paddingHorizontal: 24 }}>
      <Animated.View
        style={{
          width: 96, height: 96, borderRadius: 48, backgroundColor: C.graySoft,
          alignItems: 'center', justifyContent: 'center',
          transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) }],
        }}
      >
        <Ionicons name={icon} size={48} color={C.muted} />
      </Animated.View>
      <Text style={{ color: C.text, fontWeight: '800', fontSize: 17, marginTop: 16 }}>{title}</Text>
      {!!text && <Text style={{ color: C.sub, marginTop: 4, textAlign: 'center' }}>{text}</Text>}
    </FadeIn>
  );
}

export function InfoRow({ icon, label, text }: { icon: IconName; label?: string; text: string }) {
  return (
    <View style={s.infoRow}>
      <Ionicons name={icon} size={15} color={C.sub} />
      <Text style={s.infoText}>
        {label ? <Text style={{ color: C.muted }}>{label}: </Text> : null}
        {text}
      </Text>
    </View>
  );
}

export function SectionTitle({ text, icon }: { text: string; icon?: IconName }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, marginBottom: 10 }}>
      {icon && <Ionicons name={icon} size={18} color={C.primary} />}
      <Text style={s.section}>{text}</Text>
    </View>
  );
}

export function Stat({
  label, value, color, bg, icon, onPress,
}: { label: string; value: number; color: string; bg: string; icon: IconName; onPress?: () => void }) {
  return (
    <Press onPress={onPress} wrapStyle={{ flex: 1 }} style={[s.stat, { backgroundColor: bg }]}>
      <Ionicons name={icon} size={24} color={color} />
      <AnimatedNumber value={value} style={[s.statValue, { color }]} />
      <Text style={[s.statLabel, { color }]}>{label}</Text>
    </Press>
  );
}

export function Field({
  label, icon, hint, ...props
}: { label: string; icon: IconName; hint?: string } & TextInputProps) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={s.label}>{label}</Text>
      <View style={s.inputWrap}>
        <Ionicons name={icon} size={18} color={C.sub} />
        <TextInput style={s.input} placeholderTextColor={C.muted} {...props} />
      </View>
      {!!hint && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
          <Ionicons name="information-circle-outline" size={13} color={C.sub} />
          <Text style={s.hint}>{hint}</Text>
        </View>
      )}
    </View>
  );
}

export function Fab({ onPress }: { onPress: () => void }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: 1, delay: 300, friction: 5, useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View style={[s.fabWrap, { transform: [{ scale: v }] }]}>
      <Press onPress={onPress} scaleTo={0.9} style={s.fab}>
        <Ionicons name="add" size={32} color="#fff" />
      </Press>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 12, ...shadow },
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999,
  },
  pillText: { fontSize: 12, fontWeight: '700' },
  avatar: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontWeight: '800', fontSize: 16 },
  btn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    paddingVertical: 12, paddingHorizontal: 14, borderRadius: 12,
  },
  btnText: { fontWeight: '700', fontSize: 14 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999,
    backgroundColor: '#fff', borderWidth: 1, borderColor: C.border,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  infoText: { color: C.text, fontSize: 14, flexShrink: 1 },
  section: { fontSize: 15, fontWeight: '800', color: C.text },
  stat: { borderRadius: 14, padding: 14, gap: 2 },
  statValue: { fontSize: 30, fontWeight: '800' },
  statLabel: { fontSize: 13, fontWeight: '700' },
  label: { fontSize: 14, color: C.text, marginBottom: 6, fontWeight: '700' },
  hint: { fontSize: 12, color: C.sub, flexShrink: 1 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff',
    borderRadius: 12, borderWidth: 1, borderColor: C.border, paddingHorizontal: 12,
  },
  input: { flex: 1, paddingVertical: 12, fontSize: 15, color: C.text },
  fabWrap: { position: 'absolute', right: 20, bottom: 24 },
  fab: {
    width: 58, height: 58, borderRadius: 29, backgroundColor: C.primary,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 8, shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
});