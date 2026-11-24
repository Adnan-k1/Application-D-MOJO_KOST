import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../store';
import { BILL_STYLE, C } from '../theme';
import { KOS_NAME } from '../config';
import { Btn, Card, FadeIn, InfoRow, Pill, SectionTitle, Stat } from '../components/UI';
import { billMessage, formatDate, getBill, rupiah, sendWhatsApp } from '../utils';

export default function HomeScreen({ navigation }: any) {
  const { rooms, complaints, statusOf, lastBackup } = useStore();

  const bills = rooms.map((room) => ({ room, bill: getBill(room) }));
  const late = bills.filter((b) => b.bill.status === 'terlambat').length;
  const soon = bills.filter((b) => b.bill.status === 'segera').length;
  const newComplaints = complaints.filter((c) => statusOf(c.key) === 'baru').length;
  const needBackup =
    rooms.length > 0 && (!lastBackup || Date.now() - new Date(lastBackup).getTime() > 30 * 86400000);
  const attention = bills
    .filter((b) => b.bill.status === 'terlambat' || b.bill.status === 'segera')
    .sort((a, b) => a.bill.diff - b.bill.diff);

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <FadeIn index={0}>
        <View
          style={{
            backgroundColor: C.primary, borderRadius: 16, padding: 18, marginBottom: 16,
            flexDirection: 'row', alignItems: 'center', gap: 14,
          }}
        >
          <View
            style={{
              width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.18)',
              alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Ionicons name="business" size={28} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#dbeafe', fontSize: 13 }}>{formatDate(new Date())}</Text>
            <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800' }}>{KOS_NAME}</Text>
            <Text style={{ color: '#dbeafe', marginTop: 2 }}>{rooms.length} kamar terdaftar</Text>
          </View>
        </View>
      </FadeIn>

      {needBackup && (
        <FadeIn index={1}>
          <Card accent={C.amber}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="shield-checkmark-outline" size={22} color={C.amber} />
              <Text style={{ fontWeight: '800', fontSize: 16, color: C.text, flex: 1 }}>Data belum dicadangkan</Text>
            </View>
            <Text style={{ color: C.sub, marginTop: 6, marginBottom: 12, lineHeight: 20 }}>
              Data hanya ada di HP ini. Buat cadangan supaya aman jika HP hilang atau aplikasi terhapus.
            </Text>
            <Btn
              label="Buat Cadangan Sekarang" icon="cloud-upload-outline"
              onPress={() => navigation.navigate('Pengaturan')}
            />
          </Card>
        </FadeIn>
      )}

      {rooms.length === 0 && (
        <FadeIn index={1}>
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="rocket-outline" size={22} color={C.primary} />
              <Text style={{ fontWeight: '800', fontSize: 16, color: C.text }}>Mulai dari sini</Text>
            </View>
            <Text style={{ color: C.sub, marginTop: 6, marginBottom: 12 }}>
              Tambahkan data kamar dulu supaya tagihan bisa dipantau.
            </Text>
            <Btn label="Tambah Kamar Pertama" icon="add" onPress={() => navigation.navigate('RoomForm', {})} />
          </Card>
        </FadeIn>
      )}

      <FadeIn index={1} style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
        <Stat label="Terlambat" value={late} icon="alert-circle" color={C.red} bg={C.redSoft}
          onPress={() => navigation.navigate('Tagihan')} />
        <Stat label="Segera jatuh tempo" value={soon} icon="time" color={C.amber} bg={C.amberSoft}
          onPress={() => navigation.navigate('Tagihan')} />
      </FadeIn>
      <FadeIn index={2} style={{ flexDirection: 'row', gap: 12 }}>
        <Stat label="Keluhan baru" value={newComplaints} icon="chatbubble-ellipses" color={C.primary}
          bg={C.primarySoft} onPress={() => navigation.navigate('Keluhan')} />
        <Stat label="Total kamar" value={rooms.length} icon="bed" color={C.gray} bg={C.graySoft}
          onPress={() => navigation.navigate('Kamar')} />
      </FadeIn>

      <View style={{ marginTop: 12 }}>
        <SectionTitle text="Perlu ditagih" icon="cash-outline" />
      </View>
      {attention.length === 0 && rooms.length > 0 && (
        <FadeIn index={3}>
          <Card accent={C.green}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="checkmark-circle" size={22} color={C.green} />
              <Text style={{ color: C.green, fontWeight: '700' }}>Semua tagihan aman</Text>
            </View>
          </Card>
        </FadeIn>
      )}
      {attention.map(({ room, bill }, i) => {
        const st = BILL_STYLE[bill.status];
        return (
          <FadeIn key={room.id} index={i + 3}>
            <Card accent={st.color}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <Text style={{ fontSize: 16, fontWeight: '800', color: C.text, flex: 1 }}>
                  Kamar {room.number} · {room.tenantName || '-'}
                </Text>
                <Pill text={bill.text} color={st.color} bg={st.bg} icon={st.icon} />
              </View>
              <InfoRow icon="cash-outline" text={rupiah(room.price)} />
              <Btn
                label="Ingatkan lewat WhatsApp" icon="logo-whatsapp" color={C.wa}
                onPress={() => sendWhatsApp(room.tenantPhone, billMessage(room, 'tenant'))}
                style={{ marginTop: 12 }}
              />
            </Card>
          </FadeIn>
        );
      })}
    </ScrollView>
  );
}