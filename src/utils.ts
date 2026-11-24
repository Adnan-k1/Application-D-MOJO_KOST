import { Alert, LayoutAnimation, Linking, Platform, UIManager } from 'react-native';
import { BillStatus, Room } from './types';

const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export const monthKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

export const rupiah = (n: number) => 'Rp ' + n.toLocaleString('id-ID');

export const formatDate = (d: Date) =>
  `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;

export function normalizePhone(p: string) {
  let n = p.replace(/[^\d]/g, '');
  if (n.startsWith('0')) n = '62' + n.slice(1);
  return n;
}
export function isValidPhone(p: string) {
  if (!p.trim()) return true; // boleh kosong
  return /^62\d{8,13}$/.test(normalizePhone(p));
}

export function getBill(room: Room, now = new Date()) {
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const due = new Date(now.getFullYear(), now.getMonth(), Math.min(room.dueDay, lastDay));
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.round((due.getTime() - today.getTime()) / 86400000);

  let status: BillStatus;
  let text: string;
  if (room.lastPaidMonth && room.lastPaidMonth >= monthKey(now)) {
    status = 'lunas'; text = 'Sudah lunas bulan ini';
  } else if (diff < 0) {
    status = 'terlambat'; text = `Terlambat ${-diff} hari`;
  } else if (diff === 0) {
    status = 'segera'; text = 'Jatuh tempo hari ini';
  } else if (diff <= 3) {
    status = 'segera'; text = `${diff} hari lagi`;
  } else {
    status = 'belum'; text = `${diff} hari lagi`;
  }
  return { status, due, diff, text };
}

export function billMessage(room: Room, who: 'tenant' | 'guardian', now = new Date()) {
  const { due } = getBill(room, now);
  const sapaan = who === 'guardian' ? `Yth. Wali dari ${room.tenantName}` : `Halo ${room.tenantName}`;
  return (
    `${sapaan}, kami dari pengelola kos mengingatkan tagihan kos kamar ${room.number} ` +
    `bulan ${BULAN[now.getMonth()]} ${now.getFullYear()} sebesar ${rupiah(room.price)}, ` +
    `jatuh tempo ${formatDate(due)}. Mohon segera melakukan pembayaran. Terima kasih 🙏`
  );
}

export async function sendWhatsApp(phone: string, message: string) {
  if (!phone.trim()) {
    Alert.alert('Nomor kosong', 'Nomor telepon belum diisi di data kamar.');
    return;
  }
  const url = `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(message)}`;
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('Gagal', 'Tidak bisa membuka WhatsApp.');
  }
}
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}


export const animate = () => LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);