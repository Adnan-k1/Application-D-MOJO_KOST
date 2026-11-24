import React, { useState } from 'react';
import { FlatList, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../store';
import { C } from '../theme';
import { Avatar, Card, Empty, Fab, FadeIn, InfoRow, Press } from '../components/UI';

export default function RoomsScreen({ navigation }: any) {
  const { rooms } = useStore();
  const [q, setQ] = useState('');

  const data = rooms
    .filter((r) => (r.number + ' ' + r.tenantName).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }));

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ padding: 16, paddingBottom: 0 }}>
        <View
          style={{
            flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff',
            borderRadius: 12, paddingHorizontal: 12, borderWidth: 1, borderColor: C.border,
          }}
        >
          <Ionicons name="search" size={18} color={C.sub} />
          <TextInput
            style={{ flex: 1, paddingVertical: 12, fontSize: 15, color: C.text }}
            placeholder="Cari nomor kamar atau nama..."
            placeholderTextColor={C.muted}
            value={q}
            onChangeText={setQ}
          />
          {!!q && <Ionicons name="close-circle" size={18} color={C.muted} onPress={() => setQ('')} />}
        </View>
      </View>

      <FlatList
        data={data}
        keyExtractor={(r) => r.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 110 }}
        ListEmptyComponent={
          <Empty icon="bed-outline" title="Belum ada kamar" text="Tekan tombol + di kanan bawah untuk menambah kamar." />
        }
        renderItem={({ item, index }) => {
          const empty = !item.tenantName;
          return (
            <FadeIn index={index}>
              <Press onPress={() => navigation.navigate('RoomForm', { id: item.id })} scaleTo={0.98}>
                <Card style={{ flexDirection: 'row', gap: 12 }}>
                  {empty ? (
                    <Avatar icon="bed-outline" color={C.gray} bg={C.graySoft} />
                  ) : (
                    <Avatar label={item.number} />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 17, fontWeight: '800', color: empty ? C.muted : C.text }}>
                      {empty ? `Kamar ${item.number} kosong` : item.tenantName}
                    </Text>
                    <InfoRow icon="flash-outline" label="Token listrik" text={item.tokenNumber || '-'} />
                    <InfoRow icon="call-outline" label="HP penghuni" text={item.tenantPhone || '-'} />
                    <InfoRow icon="people-outline" label="HP wali" text={item.guardianPhone || '-'} />
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={C.muted} style={{ alignSelf: 'center' }} />
                </Card>
              </Press>
            </FadeIn>
          );
        }}
      />
      <Fab onPress={() => navigation.navigate('RoomForm', {})} />
    </View>
  );
}