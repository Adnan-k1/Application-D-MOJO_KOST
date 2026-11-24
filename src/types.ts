export type Room = {
  id: string;
  number: string;
  tenantName: string;
  tokenNumber: string;
  tenantPhone: string;
  guardianPhone: string;
  price: number;
  dueDay: number;
  lastPaidMonth: string | null; // 'YYYY-MM'
};

export type BillStatus = 'lunas' | 'terlambat' | 'segera' | 'belum';
export type ComplaintStatus = 'baru' | 'diproses' | 'selesai';

// Keluhan yang diambil dari Google Form
export type Complaint = {
  key: string;
  time: string;
  roomNo: string;
  name: string;
  title: string;
  detail: string;
};