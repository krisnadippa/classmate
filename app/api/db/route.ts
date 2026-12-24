import { NextRequest, NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';
import { createInitialDatabase } from '@/lib/seed';
import {
  AbsensiSantri,
  BookingSambang,
  KabarSantri,
  PengeluaranPondok,
  PondokDatabase,
  ProdukKantin,
  Santri,
  SesiSambang,
  TagihanKantin,
  TagihanSyahriah,
  TransaksiKantin,
  TopUpSaldo,
} from '@/lib/types';

function makeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

const BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function getCurrentPeriod() {
  const d = new Date();
  const bulan = `${BULAN_ID[d.getMonth()]} ${d.getFullYear()}`;
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const jatuhTempo = `${yyyy}-${mm}-10`;
  return { bulan, jatuhTempo };
}

function ensureAutoTagihan(
  db: PondokDatabase,
  targetBulan?: string,
  targetJatuhTempo?: string
): { added: number } {
  const current = getCurrentPeriod();
  const bulan = (targetBulan || current.bulan).trim();
  const jatuhTempo = targetJatuhTempo || current.jatuhTempo;
  const nominal = Number(db.settings.nominalSyahriahDefault || 0);
  const now = new Date().toISOString();
  const yymm = now.slice(2, 7).replace(/-/g, '');

  let added = 0;
  const activeSantri = db.santri.filter((s) => s.status === 'Aktif');
  for (const santri of activeSantri) {
    const exists = db.tagihanSyahriah.some(
      (t) => t.santriId === santri.id && t.bulan.toLowerCase() === bulan.toLowerCase()
    );
    if (!exists) {
      const inv: TagihanSyahriah = {
        id: makeId('inv'),
        kodeInvoice: `SYH-${yymm}-${String(db.tagihanSyahriah.length + 1).padStart(3, '0')}`,
        santriId: santri.id,
        santriNama: santri.nama,
        noWaWali: santri.noWaWali,
        bulan,
        nominal,
        diskon: 0,
        totalTagihan: nominal,
        status: 'Terkirim',
        jatuhTempo,
        createdAt: now,
      };
      db.tagihanSyahriah.unshift(inv);
      added += 1;
    }
  }
  return { added };
}

export async function GET() {
  const db = await readDb();
  let dirty = false;
  if (!db.absensiSantri) {
    db.absensiSantri = [];
    dirty = true;
  }
  if (!db.pengeluaran) {
    db.pengeluaran = [];
    dirty = true;
  }
  if (!db.tagihanKantin) {
    db.tagihanKantin = [];
    dirty = true;
  }
  const { added } = ensureAutoTagihan(db);
  if (added > 0 || dirty) {
    await writeDb(db);
  }
  return NextResponse.json(db);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { action, payload } = body as { action: string; payload?: Record<string, unknown> };
  const db = await readDb();
  const now = new Date().toISOString();

  switch (action) {
    case 'addSantri': {
      const p = payload as Partial<Santri>;
      if (!p?.nama || !p?.nis) {
        return NextResponse.json({ error: 'Nama dan NIS wajib diisi.' }, { status: 400 });
      }
      const nextNum = String(db.santri.length + 1).padStart(4, '0');
      const barcode = p.barcode?.trim() || `PD-2026-${nextNum}`;
      if (db.santri.some((s) => s.barcode === barcode || s.nis === p.nis)) {
        return NextResponse.json({ error: 'NIS atau Barcode sudah terdaftar.' }, { status: 400 });
      }
      const newSantri: Santri = {
        id: makeId('str'),
        nis: p.nis.trim(),
        barcode,
        nama: p.nama.trim(),
        asrama: p.asrama || 'Asrama Putra Al-Farabi',
        kamar: p.kamar || 'Kamar 01',
        kelas: p.kelas || 'VII A',
        namaWali: p.namaWali || '-',
        noWaWali: p.noWaWali || '-',
        saldo: Number(p.saldo || 0),
        limitHarian: Number(p.limitHarian || db.settings.limitJajanDefault),
        fotoUrl: p.fotoUrl || '',
        status: 'Aktif',
        createdAt: now,
      };
      db.santri.unshift(newSantri);
      ensureAutoTagihan(db);
      await writeDb(db);
      return NextResponse.json({ ok: true, db, created: newSantri });
    }

    case 'updateSantri': {
      const p = payload as Partial<Santri> & { santriId?: string };
      const targetId = p.santriId || p.id;
      const santri = db.santri.find((s) => s.id === targetId);
      if (!santri) return NextResponse.json({ error: 'Santri tidak ditemukan.' }, { status: 404 });
      if (!p.nama?.trim() || !p.nis?.trim()) {
        return NextResponse.json({ error: 'Nama dan NIS wajib diisi.' }, { status: 400 });
      }
      if (db.santri.some((s) => s.id !== santri.id && s.nis === p.nis!.trim())) {
        return NextResponse.json({ error: 'NIS sudah digunakan santri lain.' }, { status: 400 });
      }
      santri.nama = p.nama.trim();
      santri.nis = p.nis.trim();
      santri.kelas = p.kelas?.trim() || santri.kelas;
      santri.asrama = p.asrama?.trim() || santri.asrama;
      santri.kamar = p.kamar?.trim() || santri.kamar;
      santri.namaWali = p.namaWali?.trim() || '-';
      santri.noWaWali = p.noWaWali?.trim() || '-';
      santri.limitHarian = Math.max(0, Number(p.limitHarian ?? santri.limitHarian));
      if (typeof p.fotoUrl === 'string') santri.fotoUrl = p.fotoUrl;
      if (p.status) santri.status = p.status;
      await writeDb(db);
      return NextResponse.json({ ok: true, db, updated: santri });
    }

    case 'deleteSantri': {
      const { santriId } = payload as { santriId: string };
      const idx = db.santri.findIndex((s) => s.id === santriId);
      if (idx === -1) return NextResponse.json({ error: 'Santri tidak ditemukan.' }, { status: 404 });
      db.santri.splice(idx, 1);
      await writeDb(db);
      return NextResponse.json({ ok: true, db });
    }

    case 'updateSantriPhoto': {
      const { santriId, fotoUrl } = payload as { santriId: string; fotoUrl: string };
      const santri = db.santri.find((s) => s.id === santriId);
      if (!santri) return NextResponse.json({ error: 'Santri tidak ditemukan.' }, { status: 404 });
      santri.fotoUrl = fotoUrl;
      await writeDb(db);
      return NextResponse.json({ ok: true, db });
    }

    case 'topUpSaldo': {
      const { santriId, nominal, metode, catatan } = payload as {
        santriId: string;
        nominal: number;
        metode: TopUpSaldo['metode'];
        catatan?: string;
      };
      const santri = db.santri.find((s) => s.id === santriId);
      if (!santri) return NextResponse.json({ error: 'Santri tidak ditemukan.' }, { status: 404 });
      const amount = Number(nominal);
      if (!amount || amount <= 0) {
        return NextResponse.json({ error: 'Nominal top-up harus lebih dari 0.' }, { status: 400 });
      }
      santri.saldo += amount;
      const topUp: TopUpSaldo = {
        id: makeId('top'),
        kodeTopUp: `TOP-${now.slice(2, 10).replace(/-/g, '')}-${String(db.topUpSaldo.length + 1).padStart(3, '0')}`,
        santriId: santri.id,
        santriNama: santri.nama,
        nominal: amount,
        metode: metode || 'Tunai Bendahara',
        catatan: catatan || 'Isi saldo uang saku',
        createdAt: now,
      };
      db.topUpSaldo.unshift(topUp);
      await writeDb(db);
      return NextResponse.json({ ok: true, db, topUp });
    }

    case 'checkoutKantin': {
      const { barcode, items, kasir } = payload as {
        barcode: string;
        items: { produkId: string; qty: number }[];
        kasir?: string;
      };
      const santri = db.santri.find(
        (s) => s.barcode.toLowerCase() === barcode?.trim().toLowerCase() || s.nis === barcode?.trim()
      );
      if (!santri) {
        return NextResponse.json({ error: `Kartu dengan barcode "${barcode}" tidak ditemukan.` }, { status: 404 });
      }
      if (!items || items.length === 0) {
        return NextResponse.json({ error: 'Keranjang belanja masih kosong.' }, { status: 400 });
      }

      let total = 0;
      const resolvedItems: TransaksiKantin['items'] = [];
      for (const reqItem of items) {
        const produk = db.produkKantin.find((p) => p.id === reqItem.produkId);
        if (!produk) {
          return NextResponse.json({ error: 'Produk tidak ditemukan.' }, { status: 404 });
        }
        if (produk.stok < reqItem.qty) {
          return NextResponse.json({ error: `Stok ${produk.nama} tidak mencukupi.` }, { status: 400 });
        }
        total += produk.harga * reqItem.qty;
        resolvedItems.push({
          produkId: produk.id,
          nama: produk.nama,
          harga: produk.harga,
          qty: reqItem.qty,
        });
      }

      // Check daily spending limit
      const todayPrefix = now.slice(0, 10);
      const spentToday = db.transaksiKantin
        .filter((t) => t.santriId === santri.id && t.createdAt.startsWith(todayPrefix))
        .reduce((acc, t) => acc + t.total, 0);

      if (spentToday + total > santri.limitHarian) {
        return NextResponse.json(
          {
            error: `Melebihi limit jajan harian santri (${santri.limitHarian.toLocaleString('id-ID')}). Terpakai hari ini: Rp ${spentToday.toLocaleString('id-ID')}.`,
          },
          { status: 400 }
        );
      }

      if (santri.saldo < total) {
        return NextResponse.json(
          {
            error: `Saldo ${santri.nama} tidak cukup (Saldo: Rp ${santri.saldo.toLocaleString('id-ID')}, Total: Rp ${total.toLocaleString('id-ID')}).`,
          },
          { status: 400 }
        );
      }

      // Deduct stock and balance atomically
      for (const reqItem of items) {
        const produk = db.produkKantin.find((p) => p.id === reqItem.produkId)!;
        produk.stok -= reqItem.qty;
      }

      const saldoSebelum = santri.saldo;
      santri.saldo -= total;
      const saldoSesudah = santri.saldo;

      const trx: TransaksiKantin = {
        id: makeId('trx'),
        kodeTransaksi: `KNT-${now.slice(2, 10).replace(/-/g, '')}-${String(db.transaksiKantin.length + 1).padStart(3, '0')}`,
        santriId: santri.id,
        santriNama: santri.nama,
        santriBarcode: santri.barcode,
        items: resolvedItems,
        total,
        saldoSebelum,
        saldoSesudah,
        kasir: kasir || 'Kasir Kantin Utama',
        createdAt: now,
      };
      db.transaksiKantin.unshift(trx);
      await writeDb(db);
      return NextResponse.json({ ok: true, db, transaksi: trx });
    }

    case 'addProdukKantin': {
      const p = payload as Partial<ProdukKantin>;
      if (!p?.nama || !p?.harga) {
        return NextResponse.json({ error: 'Nama dan harga produk wajib diisi.' }, { status: 400 });
      }
      const produk: ProdukKantin = {
        id: makeId('prd'),
        kode: p.kode || `KTN-${String(db.produkKantin.length + 1).padStart(2, '0')}`,
        nama: p.nama.trim(),
        kategori: p.kategori || 'Makanan',
        harga: Number(p.harga),
        stok: Number(p.stok ?? 20),
      };
      db.produkKantin.push(produk);
      await writeDb(db);
      return NextResponse.json({ ok: true, db, produk });
    }

    case 'updateProdukKantin': {
      const p = payload as Partial<ProdukKantin> & { produkId?: string };
      const targetId = p.produkId || p.id;
      const produk = db.produkKantin.find((x) => x.id === targetId);
      if (!produk) return NextResponse.json({ error: 'Produk tidak ditemukan.' }, { status: 404 });
      if (!p.nama?.trim() || Number(p.harga) <= 0) {
        return NextResponse.json({ error: 'Nama dan harga produk wajib valid.' }, { status: 400 });
      }
      produk.nama = p.nama.trim();
      if (p.kategori) produk.kategori = p.kategori;
      produk.harga = Number(p.harga);
      produk.stok = Math.max(0, Number(p.stok ?? produk.stok));
      await writeDb(db);
      return NextResponse.json({ ok: true, db, produk });
    }

    case 'deleteProdukKantin': {
      const { produkId } = payload as { produkId: string };
      const idx = db.produkKantin.findIndex((x) => x.id === produkId);
      if (idx === -1) return NextResponse.json({ error: 'Produk tidak ditemukan.' }, { status: 404 });
      db.produkKantin.splice(idx, 1);
      await writeDb(db);
      return NextResponse.json({ ok: true, db });
    }

    case 'generateTagihanBulanan': {
      const { bulan, jatuhTempo } = (payload || {}) as {
        bulan?: string;
        jatuhTempo?: string;
      };
      const { added } = ensureAutoTagihan(db, bulan, jatuhTempo);
      if (added > 0) {
        await writeDb(db);
      }
      return NextResponse.json({ ok: true, db, added });
    }

    case 'createTagihan': {
      const { santriId, bulan, nominal, diskon, jatuhTempo } = payload as {
        santriId: string;
        bulan: string;
        nominal: number;
        diskon?: number;
        jatuhTempo: string;
      };
      const santri = db.santri.find((s) => s.id === santriId);
      if (!santri) return NextResponse.json({ error: 'Santri tidak ditemukan.' }, { status: 404 });
      const nom = Number(nominal);
      const disc = Number(diskon || 0);
      const total = Math.max(0, nom - disc);
      const inv: TagihanSyahriah = {
        id: makeId('inv'),
        kodeInvoice: `SYH-${now.slice(2, 7).replace(/-/g, '')}-${String(db.tagihanSyahriah.length + 1).padStart(3, '0')}`,
        santriId: santri.id,
        santriNama: santri.nama,
        noWaWali: santri.noWaWali,
        bulan: bulan || 'Januari 2027',
        nominal: nom,
        diskon: disc,
        totalTagihan: total,
        status: 'Terkirim',
        jatuhTempo: jatuhTempo || now.slice(0, 10),
        createdAt: now,
      };
      db.tagihanSyahriah.unshift(inv);
      await writeDb(db);
      return NextResponse.json({ ok: true, db, invoice: inv });
    }

    case 'payTagihan': {
      const { tagihanId, metodeBayar } = payload as {
        tagihanId: string;
        metodeBayar: TagihanSyahriah['metodeBayar'];
      };
      const inv = db.tagihanSyahriah.find((t) => t.id === tagihanId);
      if (!inv) return NextResponse.json({ error: 'Tagihan tidak ditemukan.' }, { status: 404 });
      inv.status = 'Lunas';
      inv.metodeBayar = metodeBayar || 'QRIS';
      inv.paidAt = now;
      await writeDb(db);
      return NextResponse.json({ ok: true, db, invoice: inv });
    }

    case 'addKabar': {
      const p = payload as Partial<KabarSantri>;
      const santri = db.santri.find((s) => s.id === p.santriId);
      if (!santri) return NextResponse.json({ error: 'Santri tidak ditemukan.' }, { status: 404 });
      const kabar: KabarSantri = {
        id: makeId('kbr'),
        santriId: santri.id,
        santriNama: santri.nama,
        tanggal: p.tanggal || now.slice(0, 10),
        kesehatan: p.kesehatan || 'SEHAT',
        catatanKesehatan: p.catatanKesehatan || '-',
        hafalan: p.hafalan || '-',
        kegiatan: p.kegiatan || '-',
        petugas: p.petugas || 'Musyrif Kamar',
        createdAt: now,
      };
      db.kabarSantri.unshift(kabar);
      await writeDb(db);
      return NextResponse.json({ ok: true, db, kabar });
    }

    case 'addAbsensi': {
      const p = payload as Partial<AbsensiSantri>;
      const santri = db.santri.find((s) => s.id === p.santriId);
      if (!santri) return NextResponse.json({ error: 'Santri tidak ditemukan.' }, { status: 404 });
      if (!db.absensiSantri) db.absensiSantri = [];
      const absen: AbsensiSantri = {
        id: makeId('abs'),
        santriId: santri.id,
        santriNama: santri.nama,
        tanggal: p.tanggal || now.slice(0, 10),
        sesi: p.sesi || 'KBM & Tahfidz Harian',
        status: p.status || 'Hadir',
        catatan: p.catatan || '-',
        createdAt: now,
      };
      db.absensiSantri.unshift(absen);
      await writeDb(db);
      return NextResponse.json({ ok: true, db, absen });
    }

    case 'addAbsensiBatch': {
      const { tanggal, sesi, records } = payload as {
        tanggal: string;
        sesi: string;
        records: { santriId: string; status: AbsensiSantri['status']; catatan?: string }[];
      };
      if (!tanggal || !sesi || !Array.isArray(records)) {
        return NextResponse.json({ error: 'Data absensi tidak lengkap.' }, { status: 400 });
      }
      if (!db.absensiSantri) db.absensiSantri = [];

      let savedCount = 0;
      for (const rec of records) {
        const santri = db.santri.find((s) => s.id === rec.santriId);
        if (!santri) continue;
        const existing = db.absensiSantri.find(
          (a) =>
            a.santriId === santri.id &&
            a.tanggal === tanggal &&
            a.sesi.toLowerCase() === sesi.trim().toLowerCase()
        );
        if (existing) {
          existing.status = rec.status;
          existing.catatan = rec.catatan?.trim() || '-';
        } else {
          db.absensiSantri.unshift({
            id: makeId('abs'),
            santriId: santri.id,
            santriNama: santri.nama,
            tanggal,
            sesi: sesi.trim(),
            status: rec.status,
            catatan: rec.catatan?.trim() || '-',
            createdAt: now,
          });
        }
        savedCount += 1;
      }

      await writeDb(db);
      return NextResponse.json({ ok: true, db, savedCount });
    }

    case 'createSesiSambang': {
      const { tanggal, jam, kuotaMaks } = payload as {
        tanggal: string;
        jam: string;
        kuotaMaks: number;
      };
      if (!tanggal || !jam) {
        return NextResponse.json({ error: 'Tanggal dan jam sesi wajib diisi.' }, { status: 400 });
      }
      const HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
      const d = new Date(`${tanggal}T00:00:00`);
      const hari = HARI_ID[d.getDay()] || 'Sabtu';
      const newSesi: SesiSambang = {
        id: makeId('ses'),
        hari,
        tanggal,
        jam: jam.trim(),
        kuotaMaks: Math.max(1, Number(kuotaMaks || 20)),
        terisi: 0,
      };
      db.sesiSambang.push(newSesi);
      db.sesiSambang.sort((a, b) => a.tanggal.localeCompare(b.tanggal));
      await writeDb(db);
      return NextResponse.json({ ok: true, db, sesi: newSesi });
    }

    case 'createBooking': {
      const { sesiId, santriId, jumlahTamu, source } = payload as {
        sesiId: string;
        santriId: string;
        jumlahTamu: number;
        source?: 'admin' | 'wali';
      };
      const sesi = db.sesiSambang.find((s) => s.id === sesiId);
      const santri = db.santri.find((s) => s.id === santriId);
      if (!sesi || !santri) {
        return NextResponse.json({ error: 'Sesi atau santri tidak ditemukan.' }, { status: 404 });
      }
      if (sesi.terisi >= sesi.kuotaMaks) {
        return NextResponse.json({ error: 'Kuota sesi sambang sudah penuh.' }, { status: 400 });
      }
      const isWaliRequest = source === 'wali';
      if (!isWaliRequest) {
        sesi.terisi += 1;
      }
      const booking: BookingSambang = {
        id: makeId('bkn'),
        kodeBooking: `SMB-${now.slice(2, 7).replace(/-/g, '')}-${String(db.bookingSambang.length + 1).padStart(3, '0')}`,
        sesiId: sesi.id,
        hari: sesi.hari,
        tanggal: sesi.tanggal,
        jam: sesi.jam,
        santriId: santri.id,
        santriNama: santri.nama,
        namaWali: santri.namaWali,
        jumlahTamu: Number(jumlahTamu || 2),
        status: isWaliRequest ? 'Menunggu' : 'Terjadwal',
        createdAt: now,
      };
      db.bookingSambang.unshift(booking);
      await writeDb(db);
      return NextResponse.json({ ok: true, db, booking });
    }

    case 'updateBookingStatus': {
      const { bookingId, status } = payload as {
        bookingId: string;
        status: BookingSambang['status'];
      };
      const booking = db.bookingSambang.find((b) => b.id === bookingId);
      if (!booking) return NextResponse.json({ error: 'Booking tidak ditemukan.' }, { status: 404 });
      const sesi = db.sesiSambang.find((s) => s.id === booking.sesiId);

      if (booking.status === 'Menunggu' && status === 'Terjadwal') {
        if (sesi && sesi.terisi >= sesi.kuotaMaks) {
          return NextResponse.json({ error: 'Kuota sesi sambang sudah penuh.' }, { status: 400 });
        }
        if (sesi) sesi.terisi += 1;
      } else if (
        (status === 'Dibatalkan' || status === 'Ditolak') &&
        (booking.status === 'Terjadwal' || booking.status === 'Check-In')
      ) {
        if (sesi && sesi.terisi > 0) sesi.terisi -= 1;
      }

      booking.status = status;
      await writeDb(db);
      return NextResponse.json({ ok: true, db });
    }

    case 'updateSettings': {
      db.settings = { ...db.settings, ...(payload as Partial<typeof db.settings>) };
      const uniformNominal = Number(db.settings.nominalSyahriahDefault || 0);
      for (const inv of db.tagihanSyahriah) {
        if (inv.status !== 'Lunas') {
          inv.nominal = uniformNominal;
          inv.diskon = 0;
          inv.totalTagihan = uniformNominal;
        }
      }
      await writeDb(db);
      return NextResponse.json({ ok: true, db });
    }

    case 'resetDemo': {
      const fresh = createInitialDatabase();
      await writeDb(fresh);
      return NextResponse.json({ ok: true, db: fresh });
    }

    case 'addPengeluaran': {
      const p = payload as Partial<PengeluaranPondok>;
      const nominal = Number(p.nominal || 0);
      if (!p.keterangan?.trim() || nominal <= 0) {
        return NextResponse.json(
          { error: 'Keterangan dan nominal pengeluaran (> 0) wajib diisi.' },
          { status: 400 }
        );
      }
      if (!db.pengeluaran) db.pengeluaran = [];
      const item: PengeluaranPondok = {
        id: makeId('exp'),
        kode: `EXP-${now.slice(2, 10).replace(/-/g, '')}-${String(db.pengeluaran.length + 1).padStart(3, '0')}`,
        tanggal: p.tanggal || now.slice(0, 10),
        kategori: p.kategori || 'Operasional Pondok',
        keterangan: p.keterangan.trim(),
        nominal,
        buktiNotaUrl: p.buktiNotaUrl || '',
        dibuatOleh: p.dibuatOleh || 'Admin Pondok',
        createdAt: now,
      };
      db.pengeluaran.unshift(item);
      await writeDb(db);
      return NextResponse.json({ ok: true, db, item });
    }

    case 'deletePengeluaran': {
      const { pengeluaranId } = payload as { pengeluaranId: string };
      if (!db.pengeluaran) db.pengeluaran = [];
      const idx = db.pengeluaran.findIndex((e) => e.id === pengeluaranId);
      if (idx === -1) {
        return NextResponse.json({ error: 'Data pengeluaran tidak ditemukan.' }, { status: 404 });
      }
      db.pengeluaran.splice(idx, 1);
      await writeDb(db);
      return NextResponse.json({ ok: true, db });
    }

    case 'createTagihanKantin': {
      const { catatan } = (payload || {}) as { catatan?: string };
      if (!db.tagihanKantin) db.tagihanKantin = [];
      const totalPenjualan = db.transaksiKantin.reduce((acc, t) => acc + t.total, 0);
      const totalSudahDitagih = db.tagihanKantin.reduce((acc, k) => acc + k.nominal, 0);
      const sisaTagih = Math.max(0, totalPenjualan - totalSudahDitagih);

      if (sisaTagih <= 0) {
        return NextResponse.json(
          { error: 'Tidak ada saldo penjualan kantin yang belum ditagih.' },
          { status: 400 }
        );
      }

      const klaim: TagihanKantin = {
        id: makeId('klm'),
        kodeKlaim: `KLM-${now.slice(2, 10).replace(/-/g, '')}-${String(db.tagihanKantin.length + 1).padStart(3, '0')}`,
        tanggal: now.slice(0, 10),
        jumlahTransaksi: db.transaksiKantin.length,
        nominal: sisaTagih,
        catatan: catatan?.trim() || 'Penagihan pencairan hasil penjualan kantin POS',
        status: 'Diajukan',
        createdAt: now,
      };
      db.tagihanKantin.unshift(klaim);
      await writeDb(db);
      return NextResponse.json({ ok: true, db, klaim });
    }

    case 'payTagihanKantin': {
      const { klaimId } = payload as { klaimId: string };
      if (!db.tagihanKantin) db.tagihanKantin = [];
      const klaim = db.tagihanKantin.find((k) => k.id === klaimId);
      if (!klaim) {
        return NextResponse.json({ error: 'Tagihan kantin tidak ditemukan.' }, { status: 404 });
      }
      if (klaim.status === 'Dibayar') {
        return NextResponse.json({ error: 'Tagihan ini sudah dibayar.' }, { status: 400 });
      }
      klaim.status = 'Dibayar';
      klaim.paidAt = now;

      if (!db.pengeluaran) db.pengeluaran = [];
      db.pengeluaran.unshift({
        id: makeId('exp'),
        kode: `EXP-${now.slice(2, 10).replace(/-/g, '')}-${String(db.pengeluaran.length + 1).padStart(3, '0')}`,
        tanggal: now.slice(0, 10),
        kategori: 'Setoran Kantin',
        keterangan: `Pencairan tagihan kantin (${klaim.kodeKlaim})`,
        nominal: klaim.nominal,
        dibuatOleh: 'Admin Pondok',
        createdAt: now,
      });

      await writeDb(db);
      return NextResponse.json({ ok: true, db, klaim });
    }

    default:
      return NextResponse.json({ error: `Action "${action}" tidak dikenal.` }, { status: 400 });
  }
}
