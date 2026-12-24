export type SantriStatus = 'Aktif' | 'Cuti' | 'Boyong';

export interface Santri {
  id: string;
  nis: string;
  barcode: string; // e.g., "PD-2026-0001"
  nama: string;
  asrama: string;
  kamar: string;
  kelas: string;
  namaWali: string;
  noWaWali: string;
  saldo: number;
  limitHarian: number;
  fotoUrl: string;
  status: SantriStatus;
  createdAt: string;
}

export interface ProdukKantin {
  id: string;
  kode: string;
  nama: string;
  kategori: 'Makanan' | 'Minuman' | 'Alat Tulis' | 'Kebutuhan';
  harga: number;
  stok: number;
}

export interface TransaksiKantinItem {
  produkId: string;
  nama: string;
  harga: number;
  qty: number;
}

export interface TransaksiKantin {
  id: string;
  kodeTransaksi: string;
  santriId: string;
  santriNama: string;
  santriBarcode: string;
  items: TransaksiKantinItem[];
  total: number;
  saldoSebelum: number;
  saldoSesudah: number;
  kasir: string;
  createdAt: string;
}

export interface TopUpSaldo {
  id: string;
  kodeTopUp: string;
  santriId: string;
  santriNama: string;
  nominal: number;
  metode: 'Tunai Bendahara' | 'Transfer Bank' | 'QRIS Wali';
  catatan: string;
  createdAt: string;
}

export type TagihanStatus = 'Belum Bayar' | 'Terkirim' | 'Lunas';

export interface TagihanSyahriah {
  id: string;
  kodeInvoice: string;
  santriId: string;
  santriNama: string;
  noWaWali: string;
  bulan: string; // e.g., "Desember 2026"
  nominal: number;
  diskon: number;
  totalTagihan: number;
  status: TagihanStatus;
  metodeBayar?: 'QRIS' | 'Virtual Account' | 'Tunai';
  jatuhTempo: string;
  paidAt?: string;
  createdAt: string;
}

export type KesehatanStatus = 'SEHAT' | 'SAKIT RINGAN' | 'ISTIRAHAT' | 'DIRUJUK';

export type AbsensiStatus = 'Hadir' | 'Izin' | 'Sakit' | 'Alpha';

export interface AbsensiSantri {
  id: string;
  santriId: string;
  santriNama: string;
  tanggal: string;
  sesi: string;
  status: AbsensiStatus;
  catatan: string;
  createdAt: string;
}

export interface KabarSantri {
  id: string;
  santriId: string;
  santriNama: string;
  tanggal: string;
  kesehatan: KesehatanStatus;
  catatanKesehatan: string;
  hafalan: string;
  kegiatan: string;
  petugas: string;
  createdAt: string;
}

export interface SesiSambang {
  id: string;
  hari: string; // e.g., "Sabtu"
  tanggal: string; // YYYY-MM-DD
  jam: string; // e.g., "08.00 - 10.00"
  kuotaMaks: number;
  terisi: number;
}

export interface BookingSambang {
  id: string;
  kodeBooking: string;
  sesiId: string;
  hari: string;
  tanggal: string;
  jam: string;
  santriId: string;
  santriNama: string;
  namaWali: string;
  jumlahTamu: number;
  status: 'Menunggu' | 'Terjadwal' | 'Check-In' | 'Selesai' | 'Dibatalkan' | 'Ditolak';
  createdAt: string;
}

export interface PondokSettings {
  namaPondok: string;
  alamatPondok: string;
  tahunAjaran: string;
  nominalSyahriahDefault: number;
  limitJajanDefault: number;
  targetSyahriahBulanan: number;
}

export interface PengeluaranPondok {
  id: string;
  kode: string;
  tanggal: string;
  kategori: string;
  keterangan: string;
  nominal: number;
  buktiNotaUrl?: string;
  dibuatOleh: string;
  createdAt: string;
}

export interface TagihanKantin {
  id: string;
  kodeKlaim: string;
  tanggal: string;
  jumlahTransaksi: number;
  nominal: number;
  catatan: string;
  status: 'Diajukan' | 'Dibayar';
  paidAt?: string;
  createdAt: string;
}

export interface PondokDatabase {
  settings: PondokSettings;
  santri: Santri[];
  produkKantin: ProdukKantin[];
  transaksiKantin: TransaksiKantin[];
  topUpSaldo: TopUpSaldo[];
  tagihanSyahriah: TagihanSyahriah[];
  kabarSantri: KabarSantri[];
  absensiSantri?: AbsensiSantri[];
  sesiSambang: SesiSambang[];
  bookingSambang: BookingSambang[];
  pengeluaran?: PengeluaranPondok[];
  tagihanKantin?: TagihanKantin[];
}
