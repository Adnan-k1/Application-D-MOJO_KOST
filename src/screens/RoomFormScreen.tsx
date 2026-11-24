import React, { useLayoutEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useStore } from '../store';
import { C } from '../theme';
import { Btn, Field, SectionTitle } from '../components/UI';
import { isValidPhone } from '../utils';

export default function RoomFormScreen({ route, navigation }: any) {
  const { rooms, saveRoom, deleteRoom } = useStore();
  const id: string | undefined = route.params?.id;
  const existing = rooms.find((r) => r.id === id);

  const [number, setNumber] = useState(existing?.number ?? '');
  const [tenantName, setTenantName] = useState(existing?.tenantName ?? '');
  const [tokenNumber, setTokenNumber] = useState(existing?.tokenNumber ?? '');
  const [tenantPhone, setTenantPhone] = useState(existing?.tenantPhone ?? '');
  const [guardianPhone, setGuardianPhone] = useState(existing?.guardianPhone ?? '');
  const [price, setPrice] = useState(existing ? String(existing.price) : '');
  const [dueDay, setDueDay] = useState(existing ? String(existing.dueDay) : '1');

  useLayoutEffect(() => {
    navigation.setOptions({ title: existing ? `Ubah Kamar ${existing.number}` : 'Tambah Kamar' });
  }, [navigation, existing]);

  const submit = () => {
    const no = number.trim();
    if (!no) return Alert.alert('Nomor kamar wajib diisi');
    if (rooms.some((r) => r.id !== id && r.number.trim().toLowerCase() === no.toLowerCase())) {
      return Alert.alert('Nomor kamar sudah ada', `Kamar ${no} sudah terdaftar. Gunakan nomor lain.`);
    }
    if (!isValidPhone(tenantPhone)) {
      return Alert.alert('No. HP penghuni tidak valid', 'Contoh: 081234567890 atau +6281234567890');
    }
    if (!isValidPhone(guardianPhone)) {
      return Alert.alert('No. HP wali tidak valid', 'Contoh: 081234567890 atau +6281234567890');
    }
    const priceNum = parseInt(price.replace(/\D/g, ''), 10) || 0;
    if (priceNum <= 0) return Alert.alert('Harga sewa belum diisi', 'Isi harga sewa per bulan.');
    const day = parseInt(dueDay, 10);
    if (!(day >= 1 && day <= 31)) return Alert.alert('Tanggal jatuh tempo harus antara 1 dan 31');

    saveRoom({
      id,
      number: no,
      tenantName: tenantName.trim(),
      tokenNumber: tokenNumber.trim(),
      tenantPhone: tenantPhone.trim(),
      guardianPhone: guardianPhone.trim(),
      price: priceNum,
      dueDay: day,
    });
    navigation.goBack();
  };

  const remove = () =>
    Alert.alert('Hapus kamar ini?', 'Data kamar akan hilang dari aplikasi.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: () => { deleteRoom(id!); navigation.goBack(); } },
    ]);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'android' ? 'height' : undefined}>
      <ScrollView
        style={{ backgroundColor: C.bg }}
        contentContainerStyle={{ padding: 16, paddingBottom: 48 }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <SectionTitle text="Data Kamar" icon="bed-outline" />
        <Field label="Nomor Kamar" icon="bed-outline" value={number} onChangeText={setNumber}
          hint="Harus sama dengan yang diisi penghuni di form keluhan." />
        <Field label="Nama Pemilik / Penghuni" icon="person-outline" value={tenantName} onChangeText={setTenantName}
          hint="Kosongkan jika kamar sedang kosong." />
        <Field label="Nomor Token Listrik" icon="flash-outline" value={tokenNumber} onChangeText={setTokenNumber}
          keyboardType="number-pad" />

        <SectionTitle text="Kontak" icon="call-outline" />
        <Field label="No. HP Penghuni" icon="call-outline" value={tenantPhone} onChangeText={setTenantPhone}
          keyboardType="phone-pad" placeholder="08xxxxxxxxxx" />
        <Field label="No. HP Wali" icon="people-outline" value={guardianPhone} onChangeText={setGuardianPhone}
          keyboardType="phone-pad" placeholder="08xxxxxxxxxx" />

        <SectionTitle text="Tagihan" icon="cash-outline" />
        <Field label="Harga Sewa per Bulan (Rp)" icon="cash-outline" value={price} onChangeText={setPrice}
          keyboardType="number-pad" placeholder="contoh: 800000" />
        <Field label="Tanggal Jatuh Tempo Tiap Bulan" icon="calendar-outline" value={dueDay} onChangeText={setDueDay}
          keyboardType="number-pad" hint="Isi angka 1 sampai 31." />

        <Btn label="Simpan" icon="checkmark" onPress={submit} style={{ marginTop: 8 }} />
        {existing && (
          <Btn label="Hapus Kamar" icon="trash-outline" color={C.red} variant="ghost" onPress={remove}
            style={{ marginTop: 8 }} />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}