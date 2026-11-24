import React, { useRef, useState } from 'react';
import { Alert, Modal, ScrollView, Share, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../store';
import { useLock } from '../lock';
import { C } from '../theme';
import { Btn, Card, FadeIn, InfoRow, Pill, SectionTitle } from '../components/UI';
import PinPad from '../components/PinPad';
import { formatDate } from '../utils';

type Mode = 'set' | 'change' | 'remove';
type Step = 'verify' | 'new' | 'confirm';

export default function SettingsScreen() {
  const { lastBackup, markBackup, exportData, importData } = useStore();
  const { hasPin, checkPin, setPin } = useLock();

  // ----- Cadangan -----
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [restoreText, setRestoreText] = useState('');

  const doExport = async () => {
    try {
      const res = await Share.share({ message: exportData() });
      if (res.action !== Share.dismissedAction) markBackup();
    } catch {
      Alert.alert('Gagal', 'Tidak bisa membagikan cadangan.');
    }
  };

  const doRestore = () => {
    if (!restoreText.trim()) return Alert.alert('Teks cadangan masih kosong');
    Alert.alert('Pulihkan data?', 'Data kamar saat ini akan DIGANTI dengan isi cadangan.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Pulihkan',
        style: 'destructive',
        onPress: () => {
          const r = importData(restoreText);
          Alert.alert(r.ok ? 'Berhasil' : 'Gagal', r.message);
          if (r.ok) { setRestoreOpen(false); setRestoreText(''); }
        },
      },
    ]);
  };

  // ----- PIN -----
  const [mode, setMode] = useState<Mode | null>(null);
  const [step, setStep] = useState<Step>('new');
  const [msg, setMsg] = useState('');
  const firstPin = useRef('');

  const startPin = (m: Mode) => {
    firstPin.current = '';
    setMsg('');
    setMode(m);
    setStep(m === 'set' ? 'new' : 'verify');
  };
  const closePin = () => setMode(null);

  const handlePin = (pin: string): boolean | void => {
    if (step === 'verify') {
      if (!checkPin(pin)) { setMsg('PIN salah, coba lagi'); return false; }
      setMsg('');
      if (mode === 'remove') {
        setPin(null).then(() => { closePin(); Alert.alert('PIN dimatikan'); });
        return;
      }
      setStep('new');
      return;
    }
    if (step === 'new') {
      firstPin.current = pin;
      setMsg('');
      setStep('confirm');
      return;
    }
    if (pin !== firstPin.current) {
      firstPin.current = '';
      setMsg('PIN tidak sama, ulangi dari awal');
      setStep('new');
      return false;
    }
    setPin(pin).then(() => {
      closePin();
      Alert.alert('PIN aktif', 'Aplikasi akan meminta PIN saat dibuka, dan setelah ditinggal lebih dari 1 menit.');
    });
  };

  const pinTitle =
    step === 'verify' ? 'Masukkan PIN saat ini' : step === 'new' ? 'Buat PIN baru (4 angka)' : 'Ulangi PIN baru';

  const backupOld = !lastBackup || Date.now() - new Date(lastBackup).getTime() > 30 * 86400000;

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 48 }}>
      <FadeIn index={0}>
        <SectionTitle text="Cadangan Data" icon="cloud-upload-outline" />
        <Card accent={backupOld ? C.amber : C.green}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons
              name={backupOld ? 'warning-outline' : 'shield-checkmark-outline'}
              size={20}
              color={backupOld ? C.amber : C.green}
            />
            <Text style={{ fontWeight: '800', color: C.text, flex: 1 }}>
              {lastBackup ? `Terakhir dicadangkan ${formatDate(new Date(lastBackup))}` : 'Belum pernah dicadangkan'}
            </Text>
          </View>
          <Text style={{ color: C.sub, marginTop: 8, lineHeight: 20 }}>
            Data hanya tersimpan di HP ini. Bagikan cadangan ke WhatsApp sendiri atau Google Drive secara berkala,
            lalu pulihkan jika ganti HP atau aplikasi terhapus.
          </Text>
          <Btn label="Bagikan Cadangan Data" icon="share-social-outline" onPress={doExport} style={{ marginTop: 12 }} />
          <Btn
            label="Pulihkan dari Cadangan" icon="download-outline" variant="outline"
            onPress={() => setRestoreOpen(true)} style={{ marginTop: 8 }}
          />
        </Card>
      </FadeIn>

      <FadeIn index={1}>
        <SectionTitle text="Keamanan" icon="lock-closed-outline" />
        <Card accent={hasPin ? C.green : C.gray}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontWeight: '800', color: C.text }}>Kunci PIN</Text>
            <Pill
              text={hasPin ? 'Aktif' : 'Belum aktif'}
              color={hasPin ? C.green : C.gray}
              bg={hasPin ? C.greenSoft : C.graySoft}
              icon={hasPin ? 'checkmark-circle' : 'lock-open-outline'}
            />
          </View>
          <Text style={{ color: C.sub, marginTop: 8, lineHeight: 20 }}>
            Melindungi data penghuni jika HP dipinjam orang lain. PIN tidak bisa dipulihkan jika lupa,
            jadi buat cadangan data lebih dulu.
          </Text>
          {hasPin ? (
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
              <Btn label="Ganti PIN" icon="key-outline" variant="outline" style={{ flex: 1 }} onPress={() => startPin('change')} />
              <Btn label="Matikan" icon="lock-open-outline" color={C.red} variant="outline" style={{ flex: 1 }} onPress={() => startPin('remove')} />
            </View>
          ) : (
            <Btn label="Aktifkan PIN" icon="lock-closed-outline" onPress={() => startPin('set')} style={{ marginTop: 12 }} />
          )}
        </Card>
      </FadeIn>

      <FadeIn index={2}>
        <SectionTitle text="Tentang" icon="information-circle-outline" />
        <Card>
          <InfoRow icon="phone-portrait-outline" text="Versi 1.0.0" />
          <InfoRow icon="save-outline" text="Data disimpan di HP ini, tanpa server." />
        </Card>
      </FadeIn>

      {/* Modal pulihkan */}
      <Modal visible={restoreOpen} animationType="slide" onRequestClose={() => setRestoreOpen(false)}>
        <ScrollView
          style={{ backgroundColor: C.bg }}
          contentContainerStyle={{ padding: 16, paddingTop: 56 }}
          keyboardShouldPersistTaps="handled"
        >
          <SectionTitle text="Pulihkan dari Cadangan" icon="download-outline" />
          <Text style={{ color: C.sub, marginBottom: 12, lineHeight: 20 }}>
            Buka pesan cadangan tadi, salin seluruh teksnya, lalu tempel di kolom berikut.
          </Text>
          <TextInput
            value={restoreText}
            onChangeText={setRestoreText}
            multiline
            placeholder="Tempel teks cadangan di sini..."
            placeholderTextColor={C.muted}
            style={{
              backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: C.border,
              padding: 12, height: 200, textAlignVertical: 'top', fontSize: 13, color: C.text,
            }}
          />
          <Btn label="Pulihkan Data" icon="checkmark" onPress={doRestore} style={{ marginTop: 16 }} />
          <Btn
            label="Batal" icon="close" variant="ghost" color={C.sub}
            onPress={() => { setRestoreOpen(false); setRestoreText(''); }}
            style={{ marginTop: 8 }}
          />
        </ScrollView>
      </Modal>

      {/* Modal PIN */}
      <Modal visible={!!mode} animationType="slide" onRequestClose={closePin}>
        <View style={{ flex: 1, backgroundColor: C.bg, justifyContent: 'center' }}>
          <PinPad title={pinTitle} subtitle={msg || undefined} onComplete={handlePin} />
          <View style={{ position: 'absolute', bottom: 40, left: 24, right: 24 }}>
            <Btn label="Batal" icon="close" variant="ghost" color={C.sub} onPress={closePin} />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}