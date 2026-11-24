import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Complaint, ComplaintStatus, Room } from './types';
import { monthKey } from './utils';
import { fetchComplaints } from './complaints';
import { SHEET_CSV_URL } from './config';

const KEY = 'kos-app-data-v2';
const BACKUP_MARK = 'KOSBACKUP1';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export type ImportResult = { ok: boolean; message: string };

type Ctx = {
  ready: boolean;
  rooms: Room[];
  saveRoom: (r: Omit<Room, 'id' | 'lastPaidMonth'> & { id?: string }) => void;
  deleteRoom: (id: string) => void;
  setPaid: (id: string, paid: boolean) => void;
  complaints: Complaint[];
  statusOf: (key: string) => ComplaintStatus;
  setStatus: (key: string, s: ComplaintStatus) => void;
  syncing: boolean;
  syncError: string | null;
  lastSync: string | null;
  refreshComplaints: () => Promise<void>;
  lastBackup: string | null;
  markBackup: () => void;
  exportData: () => string;
  importData: (text: string) => ImportResult;
};

const StoreCtx = createContext<Ctx>(null as unknown as Ctx);
export const useStore = () => useContext(StoreCtx);

function sanitizeRoom(x: any): Room | null {
  if (!x || typeof x.id !== 'string' || typeof x.number !== 'string') return null;
  const day = parseInt(String(x.dueDay), 10);
  return {
    id: x.id,
    number: x.number,
    tenantName: String(x.tenantName ?? ''),
    tokenNumber: String(x.tokenNumber ?? ''),
    tenantPhone: String(x.tenantPhone ?? ''),
    guardianPhone: String(x.guardianPhone ?? ''),
    price: Number(x.price) || 0,
    dueDay: day >= 1 && day <= 31 ? day : 1,
    lastPaidMonth: typeof x.lastPaidMonth === 'string' ? x.lastPaidMonth : null,
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [statusMap, setStatusMap] = useState<Record<string, ComplaintStatus>>({});
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [lastBackup, setLastBackup] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          const d = JSON.parse(raw);
          setRooms(d.rooms ?? []);
          setComplaints(d.complaints ?? []);
          setStatusMap(d.statusMap ?? {});
          setLastSync(d.lastSync ?? null);
          setLastBackup(d.lastBackup ?? null);
        }
      })
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) {
      AsyncStorage.setItem(
        KEY,
        JSON.stringify({ rooms, complaints, statusMap, lastSync, lastBackup }),
      );
    }
  }, [rooms, complaints, statusMap, lastSync, lastBackup, ready]);

  const refreshComplaints = useCallback(async () => {
    if (!SHEET_CSV_URL) return;
    setSyncing(true);
    setSyncError(null);
    try {
      setComplaints(await fetchComplaints());
      setLastSync(new Date().toISOString());
    } catch (e: any) {
      setSyncError(e?.message ?? 'Gagal mengambil data keluhan. Cek koneksi internet.');
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    if (ready) refreshComplaints();
  }, [ready, refreshComplaints]);

  const saveRoom: Ctx['saveRoom'] = useCallback((r) => {
    setRooms((prev) =>
      r.id
        ? prev.map((x) => (x.id === r.id ? { ...x, ...r, id: x.id } : x))
        : [...prev, { ...r, id: uid(), lastPaidMonth: null }],
    );
  }, []);

  const deleteRoom = useCallback((id: string) => {
    setRooms((p) => p.filter((r) => r.id !== id));
  }, []);

  const setPaid = useCallback((id: string, paid: boolean) => {
    setRooms((p) =>
      p.map((r) => (r.id === id ? { ...r, lastPaidMonth: paid ? monthKey() : null } : r)),
    );
  }, []);

  const statusOf = useCallback((key: string) => statusMap[key] ?? 'baru', [statusMap]);
  const setStatus = useCallback((key: string, s: ComplaintStatus) => {
    setStatusMap((m) => ({ ...m, [key]: s }));
  }, []);

  const markBackup = useCallback(() => setLastBackup(new Date().toISOString()), []);

  const exportData = useCallback(() => {
    const payload = {
      app: 'kos-app',
      version: 1,
      exportedAt: new Date().toISOString(),
      rooms,
      statusMap,
    };
    return `Cadangan data aplikasi kos (jangan diubah)\n${BACKUP_MARK}\n${JSON.stringify(payload)}`;
  }, [rooms, statusMap]);

  const importData = useCallback((text: string): ImportResult => {
    const mark = text.indexOf(BACKUP_MARK);
    const start = text.indexOf('{', mark < 0 ? 0 : mark);
    const end = text.lastIndexOf('}');
    if (mark < 0 || start < 0 || end <= start) {
      return { ok: false, message: 'Teks cadangan tidak dikenali. Salin seluruh pesan cadangan, termasuk baris KOSBACKUP1.' };
    }
    try {
      const d = JSON.parse(text.slice(start, end + 1));
      if (d.app !== 'kos-app' || !Array.isArray(d.rooms)) throw new Error('format');
      const list: Room[] = d.rooms
        .map(sanitizeRoom)
        .filter((r: Room | null): r is Room => r !== null);
      const map: Record<string, ComplaintStatus> = {};
      for (const [k, v] of Object.entries(d.statusMap ?? {})) {
        if (v === 'baru' || v === 'diproses' || v === 'selesai') map[k] = v as ComplaintStatus;
      }
      setRooms(list);
      setStatusMap(map);
      return { ok: true, message: `${list.length} kamar berhasil dipulihkan.` };
    } catch {
      return { ok: false, message: 'Isi cadangan rusak atau terpotong. Pastikan teks disalin seluruhnya.' };
    }
  }, []);

  return (
    <StoreCtx.Provider
      value={{
        ready, rooms, saveRoom, deleteRoom, setPaid,
        complaints, statusOf, setStatus, syncing, syncError, lastSync, refreshComplaints,
        lastBackup, markBackup, exportData, importData,
      }}
    >
      {children}
    </StoreCtx.Provider>
  );
}