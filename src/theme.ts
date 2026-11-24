import { Ionicons } from '@expo/vector-icons';
import { BillStatus, ComplaintStatus } from './types';

type IconName = keyof typeof Ionicons.glyphMap;

export const C = {
  primary: '#2563eb',
  primarySoft: '#dbeafe',
  bg: '#f3f4f6',
  card: '#ffffff',
  text: '#111827',
  sub: '#4b5563',
  muted: '#9ca3af',
  border: '#d1d5db',
  green: '#15803d',
  greenSoft: '#dcfce7',
  red: '#b91c1c',
  redSoft: '#fee2e2',
  amber: '#b45309',
  amberSoft: '#fef3c7',
  gray: '#4b5563',
  graySoft: '#e5e7eb',
  wa: '#128C7E',
};

export const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.07,
  shadowRadius: 6,
  shadowOffset: { width: 0, height: 2 },
  elevation: 2,
};

export const BILL_STYLE: Record<BillStatus, { label: string; color: string; bg: string; icon: IconName }> = {
  terlambat: { label: 'Terlambat', color: C.red, bg: C.redSoft, icon: 'alert-circle' },
  segera: { label: 'Segera jatuh tempo', color: C.amber, bg: C.amberSoft, icon: 'time' },
  lunas: { label: 'Lunas', color: C.green, bg: C.greenSoft, icon: 'checkmark-circle' },
  belum: { label: 'Belum jatuh tempo', color: C.gray, bg: C.graySoft, icon: 'hourglass-outline' },
};

export const COMPLAINT_STYLE: Record<ComplaintStatus, { label: string; color: string; bg: string; icon: IconName }> = {
  baru: { label: 'Baru', color: C.red, bg: C.redSoft, icon: 'alert-circle' },
  diproses: { label: 'Diproses', color: C.amber, bg: C.amberSoft, icon: 'construct' },
  selesai: { label: 'Selesai', color: C.green, bg: C.greenSoft, icon: 'checkmark-circle' },
};