import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../theme';
import { KOS_NAME } from '../config';
import { useLock } from '../lock';
import PinPad from './PinPad';

export default function LockScreen() {
  const { checkPin, unlock } = useLock();
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: C.bg, justifyContent: 'center', zIndex: 100 }]}>
      <PinPad
        title="Masukkan PIN"
        subtitle={KOS_NAME}
        onComplete={(p) => {
          if (checkPin(p)) {
            unlock();
            return true;
          }
          return false;
        }}
      />
      <View
        style={{
          position: 'absolute', bottom: 40, left: 24, right: 24,
          flexDirection: 'row', gap: 6, justifyContent: 'center',
        }}
      >
        <Ionicons name="information-circle-outline" size={14} color={C.sub} style={{ marginTop: 2 }} />
        <Text style={{ color: C.sub, fontSize: 12, flexShrink: 1, textAlign: 'center' }}>
          Lupa PIN? Hapus data aplikasi lewat pengaturan HP, lalu pulihkan dari cadangan.
        </Text>
      </View>
    </View>
  );
}