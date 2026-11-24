import React, { useState } from 'react';
import { FlatList, Share, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../store';
import { COMPLAINT_STYLE, C } from '../theme';
import { ComplaintStatus } from '../types';
import { FORM_URL, SHEET_CSV_URL } from '../config';
import { animate } from '../utils';
import { Avatar, Btn, Card, Chip, Empty, FadeIn, InfoRow, Pill, Press } from '../components/UI';

type Filter = ComplaintStatus | 'semua';
const STATUSES: ComplaintStatus[] = ['baru', 'diproses', 'selesai'];

export default function ComplaintsScreen() {
  const { rooms, complaints, statusOf, setStatus, syncing, syncError, lastSync, refreshComplaints } = useStore();
  const [filter, setFilter] = useState<Filter>('semua');

  const count = (f: Filter) =>
    f === 'semua' ? complaints.length : complaints.filter((c) => statusOf(c.key) === f).length;
  const data = complaints.filter((c) => filter === 'semua' || statusOf(c.key) === filter);
  const findRoom = (no: string) =>
    rooms.find((r) => r.number.trim().toLowerCase() === no.trim().toLowerCase());

  const changeFilter = (f: Filter) => { animate(); setFilter(f); };
  const changeStatus = (key: string, s: ComplaintStatus) => { animate(); setStatus(key, s); };

  const shareForm = () =>
    Share.share({
      message: `Halo penghuni kos, kalau ada keluhan atau kerusakan di kamar, silakan isi form berikut ya:\n${FORM_URL}`,
    });

  if (!SHEET_CSV_URL) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, padding: 16 }}>
        <FadeIn>
          <Card accent={C.amber}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="link-outline" size={22} color={C.amber} />
              <Text style={{ fontWeight: '800', fontSize: 16, color: C.text }}>Belum terhubung ke Google Form</Text>
            </View>
            <Text style={{ color: C.sub, marginTop: 8, lineHeight: 20 }}>
              Buat Google Form keluhan, lalu isi SHEET_CSV_URL dan FORM_URL di file src/config.ts.
              Setelah itu keluhan dari penghuni akan muncul di sini.
            </Text>
          </Card>
        </FadeIn>
      </View>
    );
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(c) => c.key}
      style={{ backgroundColor: C.bg }}
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      refreshing={syncing}
      onRefresh={refreshComplaints}
      ListHeaderComponent={
        <View style={{ marginBottom: 8 }}>
          {!!FORM_URL && (
            <Btn label="Bagikan Link Form ke Penghuni" icon="share-social-outline" onPress={shareForm}
              style={{ marginBottom: 12 }} />
          )}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Chip icon="list-outline" text={`Semua (${count('semua')})`} on={filter === 'semua'}
              onPress={() => changeFilter('semua')} />
            {STATUSES.map((st) => (
              <Chip key={st} icon={COMPLAINT_STYLE[st].icon} text={`${COMPLAINT_STYLE[st].label} (${count(st)})`}
                on={filter === st} onPress={() => changeFilter(st)} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 }}>
            <Ionicons name="refresh-outline" size={14} color={C.sub} />
            <Text style={{ color: C.sub, fontSize: 12, flexShrink: 1 }}>
              {lastSync
                ? `Diperbarui ${new Date(lastSync).toLocaleString('id-ID')} · tarik layar ke bawah untuk memuat ulang`
                : 'Tarik layar ke bawah untuk memuat keluhan'}
            </Text>
          </View>
          {!!syncError && (
            <Card accent={C.red} style={{ marginTop: 10, marginBottom: 0 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="cloud-offline-outline" size={18} color={C.red} />
                <Text style={{ color: C.red, fontWeight: '700' }}>Gagal memuat keluhan</Text>
              </View>
              <Text style={{ color: C.sub, marginTop: 4 }}>{syncError}</Text>
            </Card>
          )}
        </View>
      }
      ListEmptyComponent={
        <Empty icon="chatbubble-ellipses-outline" title="Tidak ada keluhan"
          text="Keluhan yang diisi penghuni lewat form akan muncul di sini." />
      }
      renderItem={({ item, index }) => {
        const status = statusOf(item.key);
        const st = COMPLAINT_STYLE[status];
        const room = findRoom(item.roomNo);
        return (
          <FadeIn index={index}>
            <Card accent={st.color}>
              <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                <Avatar label={item.roomNo || '?'} />
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                    <Text style={{ fontSize: 16, fontWeight: '800', color: C.text, flex: 1 }}>{item.title}</Text>
                    <Pill text={st.label} color={st.color} bg={st.bg} icon={st.icon} />
                  </View>
                  <InfoRow
                    icon="person-outline"
                    text={
                      room
                        ? `Kamar ${room.number} · ${room.tenantName || item.name}`
                        : `Kamar ${item.roomNo} (belum terdaftar) · ${item.name}`
                    }
                  />
                  <InfoRow icon="time-outline" text={item.time} />
                </View>
              </View>

              {!!item.detail && (
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                  <Ionicons name="document-text-outline" size={16} color={C.sub} style={{ marginTop: 2 }} />
                  <Text style={{ color: C.text, lineHeight: 20, flex: 1 }}>{item.detail}</Text>
                </View>
              )}

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12, marginBottom: 6 }}>
                <Ionicons name="swap-horizontal-outline" size={14} color={C.sub} />
                <Text style={{ color: C.sub, fontSize: 12, fontWeight: '700' }}>UBAH STATUS</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {STATUSES.map((s) => {
                  const on = status === s;
                  const sty = COMPLAINT_STYLE[s];
                  return (
                    <Press
                      key={s}
                      onPress={() => changeStatus(item.key, s)}
                      wrapStyle={{ flex: 1 }}
                      style={{
                        flexDirection: 'row', gap: 4, paddingVertical: 10, borderRadius: 10,
                        alignItems: 'center', justifyContent: 'center',
                        backgroundColor: on ? sty.color : '#fff', borderWidth: 1.5, borderColor: sty.color,
                      }}
                    >
                      <Ionicons name={sty.icon} size={15} color={on ? '#fff' : sty.color} />
                      <Text style={{ color: on ? '#fff' : sty.color, fontWeight: '700' }}>{sty.label}</Text>
                    </Press>
                  );
                })}
              </View>
            </Card>
          </FadeIn>
        );
      }}
    />
  );
}