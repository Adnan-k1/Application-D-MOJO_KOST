import { SHEET_CSV_URL } from './config';
import { Complaint } from './types';

export function parseCSV(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field); field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      rows.push(row); row = [];
    } else field += ch;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

export async function fetchComplaints(): Promise<Complaint[]> {
  const sep = SHEET_CSV_URL.includes('?') ? '&' : '?';
  const res = await fetch(`${SHEET_CSV_URL}${sep}t=${Date.now()}`);
  if (!res.ok) throw new Error(`Gagal mengambil data (kode ${res.status}). Cek link CSV.`);

  const rows = parseCSV(await res.text());
  if (rows.length === 0) return [];

  const head = rows[0].map((h) => h.toLowerCase());
  const find = (word: string) => head.findIndex((h, i) => i > 0 && h.includes(word));
  const iRoom = find('kamar');
  const iName = find('nama');
  const iTitle = find('judul');
  const iDetail = find('detail');

  if (iRoom < 0 || iTitle < 0) {
    throw new Error(
      'Kolom tidak dikenali. Pastikan pertanyaan form bernama: Nomor Kamar, Nama, Judul Keluhan, Detail Keluhan, dan link CSV mengarah ke sheet jawaban.',
    );
  }

  return rows
    .slice(1)
    .map((r) => {
      const time = (r[0] ?? '').trim();
      const roomNo = (r[iRoom] ?? '').trim();
      const title = (r[iTitle] ?? '').trim();
      return {
        key: `${time}|${roomNo}|${title}`,
        time,
        roomNo,
        name: iName >= 0 ? (r[iName] ?? '').trim() : '',
        title,
        detail: iDetail >= 0 ? (r[iDetail] ?? '').trim() : '',
      };
    })
    .reverse(); // terbaru di atas
}