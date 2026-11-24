import React, { useMemo, useState } from 'react';
import { Alert, FlatList, Text, View } from 'react-native';
import { useStore } from '../store';
import { BILL_STYLE, C } from '../theme';
import { Btn, Card, Chip, Empty, FadeIn, InfoRow, Pill } from '../components/UI';
import { animate, billMessage, formatDate, getBill, rupiah, sendWhatsApp } from '../utils';
import { BillStatus } from '../types';

const ORDER: Record<BillStatus, number> = { terlambat: 0, segera: 1, belum: 2, lunas: 3 };
type Filter = 'belum' | 'lunas' | 'semua';

export default function BillingScreen() {
  const { rooms, setPaid } = useStore();
  const [filter, setFilter] = useState<Filter>('belum');

  const all = useMemo(
    () =>
      rooms
        .map((room) => ({ room, bill: getBill(room) }))
        .sort((a, b) => ORDER[a.bill.status] - ORDER[b.bill.status]),
    [rooms],
  );
  const unpaidCount = all.filter((i) => i.bill.status !== 'lunas').length;
  const paidCount = all.length - unpaidCount;
  const items = all.filter((i) =>
    filter === 'semua' ? true : filter === 'lunas' ? i.bill.status === 'lunas' : i.bill.status !== 'lunas',
  );

  const changeFilter = (f: Filter) => { animate(); setFilter(f); };

  const confirmPaid = (id: string, name: string, paid: boolean) =>
    Alert.alert(
      paid ? 'Batalkan status lunas?' : 'Tandai sudah bayar?',
      paid ? `Tagihan ${name} akan kembali belum lunas.` : `Tagihan bulan ini untuk ${name} ditandai lunas.`,
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Ya', onPress: () => { animate(); setPaid(id, !paid); } },
      ],
    );

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 16, paddingBottom: 4 }}>
        <Chip icon="alert-circle-outline" text={`Belum lunas (${unpaidCount})`} on={filter === 'belum'}
          onPress={() => changeFilter('belum')} />
        <Chip icon="checkmark-circle-outline" text={`Lunas (${paidCount})`} on={filter === 'lunas'}
          onPress={() => changeFilter('lunas')} />
        <Chip icon="list-outline" text="Semua" on={filter === 'semua'} onPress={() => changeFilter('semua')} />
      </View>

      <FlatList
        data={items}
        keyExtractor={(i) => i.room.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        ListEmptyComponent={
          <Empty
            icon="cash-outline"
            title={rooms.length === 0 ? 'Belum ada kamar' : 'Tidak ada tagihan di sini'}
            text={rooms.length === 0 ? 'Tambahkan kamar di tab Kamar.' : undefined}
          />
        }
        renderItem={({ item: { room, bill }, index }) => {
          const st = BILL_STYLE[bill.status];
          const paid = bill.status === 'lunas';
          return (
            <FadeIn index={index}>
              <Card accent={st.color}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: C.text, flex: 1 }}>
                    Kamar {room.number} · {room.tenantName || '-'}
                  </Text>
                  <Pill text={st.label} color={st.color} bg={st.bg} icon={st.icon} />
                </View>

                <Text style={{ fontSize: 22, fontWeight: '800', color: C.text, marginTop: 8 }}>
                  {rupiah(room.price)}
                </Text>
                <InfoRow icon="calendar-outline" text={`Jatuh tempo ${formatDate(bill.due)}`} />
                <InfoRow icon="time-outline" text={bill.text} />

                {!paid && (
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                    <Btn label="Ingatkan Penghuni" icon="logo-whatsapp" color={C.wa} style={{ flex: 1 }}
                      onPress={() => sendWhatsApp(room.tenantPhone, billMessage(room, 'tenant'))} />
                    <Btn label="Ingatkan Wali" icon="logo-whatsapp" color={C.wa} variant="outline" style={{ flex: 1 }}
                      onPress={() => sendWhatsApp(room.guardianPhone, billMessage(room, 'guardian'))} />
                  </View>
                )}
                <Btn
                  label={paid ? 'Batalkan status lunas' : 'Tandai sudah bayar'}
                  icon={paid ? 'arrow-undo-outline' : 'checkmark-circle-outline'}
                  color={paid ? C.gray : C.primary}
                  variant={paid ? 'ghost' : 'outline'}
                  onPress={() => confirmPaid(room.id, room.tenantName || `kamar ${room.number}`, paid)}
                  style={{ marginTop: 8 }}
                />
              </Card>
            </FadeIn>
          );
        }}
      />
    </View>
  );
}