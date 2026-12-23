'use client';

import React, { useState } from 'react';
import {
  Wallet,
  HeartPulse,
  FileText,
  CalendarClock,
  CheckCircle2,
  User,
  BookOpen,
  Activity,
  ShoppingBag,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { formatDateID, formatDateTimeID, formatRupiah } from '@/lib/format';
import { KesehatanStatus } from '@/lib/types';

function kesehatanBadgeClass(status: KesehatanStatus) {
  switch (status) {
    case 'SEHAT':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'SAKIT RINGAN':
    case 'ISTIRAHAT':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'DIRUJUK':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export default function PortalWaliPage() {
  const { db, loading, busy, runAction } = usePondok();
  const [santriId, setSantriId] = useState('');
  const [paidMsg, setPaidMsg] = useState<string | null>(null);
  const [reqSesiId, setReqSesiId] = useState('');
  const [reqTamu, setReqTamu] = useState('2');
  const [sambangMsg, setSambangMsg] = useState<string | null>(null);

  if (loading || !db) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        Memuat laporan Portal Wali Santri...
      </div>
    );
  }

  const santri = db.santri.find((s) => s.id === santriId) || db.santri[0];
  if (!santri) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        Belum ada data santri terdaftar.
      </div>
    );
  }

  const kabarTerbaru = db.kabarSantri.filter((k) => k.santriId === santri.id);
  const transaksiKantin = db.transaksiKantin.filter((t) => t.santriId === santri.id);
  const tagihanList = db.tagihanSyahriah.filter((t) => t.santriId === santri.id);
  const bookingList = db.bookingSambang.filter((b) => b.santriId === santri.id);

  const todayPrefix = new Date().toISOString().slice(0, 10);
  const spentToday = transaksiKantin
    .filter((t) => t.createdAt.startsWith(todayPrefix))
    .reduce((acc, t) => acc + t.total, 0);
  const limitPct = Math.min(100, Math.round((spentToday / Math.max(1, santri.limitHarian)) * 100));

  const latestKabar = kabarTerbaru[0];
  const unpaidCount = tagihanList.filter((t) => t.status !== 'Lunas').length;

  const initials = santri.nama
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <div className="space-y-6">
      {/* Hero Profile Card */}
      <section className="rounded-3xl bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-600 p-6 sm:p-7 text-white shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur border border-white/25 flex items-center justify-center overflow-hidden shrink-0">
              {santri.fotoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={santri.fotoUrl}
                  alt={santri.nama}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xl font-bold tracking-wide text-white">{initials}</span>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-semibold tracking-wide">
                  {santri.status}
                </span>
                <span className="text-xs text-blue-100 font-mono">NIS {santri.nis}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold mt-1 truncate">{santri.nama}</h1>
              <p className="text-xs sm:text-sm text-blue-100 truncate">
                Kelas {santri.kelas} · {santri.asrama} ({santri.kamar})
              </p>
            </div>
          </div>

          <div className="flex flex-col items-stretch sm:items-end gap-1.5">
            <label
              htmlFor="wali-santri-select"
              className="text-[11px] font-medium text-blue-100 flex items-center gap-1"
            >
              <User className="w-3 h-3" />
              Pilih Santri (Wali: {santri.namaWali})
            </label>
            <select
              id="wali-santri-select"
              value={santri.id}
              onChange={(e) => {
                setSantriId(e.target.value);
                setPaidMsg(null);
              }}
              className="px-3.5 py-2.5 rounded-xl bg-white text-slate-800 text-xs sm:text-sm font-semibold shadow-xs focus:outline-none"
            >
              {db.santri.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama} — {s.kelas}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 4 Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/15">
          <div className="rounded-2xl bg-white/10 backdrop-blur px-4 py-3">
            <div className="text-[11px] text-blue-100 font-medium">Saldo Uang Saku</div>
            <div className="text-lg font-bold mt-0.5">{formatRupiah(santri.saldo)}</div>
          </div>
          <div className="rounded-2xl bg-white/10 backdrop-blur px-4 py-3">
            <div className="text-[11px] text-blue-100 font-medium">Kondisi Kesehatan</div>
            <div className="text-lg font-bold mt-0.5">
              {latestKabar ? latestKabar.kesehatan : 'Belum ada data'}
            </div>
          </div>
          <div className="rounded-2xl bg-white/10 backdrop-blur px-4 py-3">
            <div className="text-[11px] text-blue-100 font-medium">Tagihan Syahriah</div>
            <div className="text-lg font-bold mt-0.5">
              {unpaidCount === 0 ? 'Semua Lunas' : `${unpaidCount} Belum Lunas`}
            </div>
          </div>
          <div className="rounded-2xl bg-white/10 backdrop-blur px-4 py-3">
            <div className="text-[11px] text-blue-100 font-medium">Jadwal Sambang</div>
            <div className="text-lg font-bold mt-0.5">
              {bookingList.length === 0 ? 'Belum ada' : `${bookingList.length} Terjadwal`}
            </div>
          </div>
        </div>
      </section>

      {paidMsg && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{paidMsg}</span>
        </div>
      )}

      {/* Main 2-Column Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* 1. Kabar Santri */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <HeartPulse className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Laporan Harian Santri</h2>
                <p className="text-[11px] text-slate-400">
                  Update kesehatan, hafalan &amp; aktivitas dari pengurus
                </p>
              </div>
            </div>
          </div>

          {kabarTerbaru.length === 0 ? (
            <div className="py-8 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-400">
              Belum ada catatan kabar santri terbaru.
            </div>
          ) : (
            <div className="space-y-3">
              {kabarTerbaru.slice(0, 3).map((k) => (
                <div
                  key={k.id}
                  className="p-4 rounded-xl bg-slate-50/80 border border-slate-100 space-y-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-slate-400">
                      {formatDateID(k.tanggal)} · {k.petugas}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${kesehatanBadgeClass(
                        k.kesehatan
                      )}`}
                    >
                      {k.kesehatan}
                    </span>
                  </div>

                  <p className="text-slate-600">{k.catatanKesehatan}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <div className="flex items-start gap-2 bg-white p-2.5 rounded-lg border border-slate-100">
                      <BookOpen className="w-3.5 h-3.5 text-indigo-500 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-[10px] font-semibold uppercase text-slate-400">
                          Hafalan
                        </div>
                        <div className="font-semibold text-slate-800">{k.hafalan}</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 bg-white p-2.5 rounded-lg border border-slate-100">
                      <Activity className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-[10px] font-semibold uppercase text-slate-400">
                          Kegiatan
                        </div>
                        <div className="font-semibold text-slate-800">{k.kegiatan}</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 2. Uang Saku & Transaksi Kantin */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Uang Saku &amp; Jajan Kantin</h2>
                <p className="text-[11px] font-mono text-slate-400">
                  Kartu Barcode: {santri.barcode}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-semibold uppercase text-slate-400">Sisa Saldo</div>
              <div className="text-lg font-bold text-emerald-600">{formatRupiah(santri.saldo)}</div>
            </div>
          </div>

          {/* Daily Limit Bar */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500 font-medium">Pemakaian jajan hari ini</span>
              <span className="font-bold text-slate-800">
                {formatRupiah(spentToday)} / {formatRupiah(santri.limitHarian)}
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  limitPct >= 90 ? 'bg-rose-500' : 'bg-blue-600'
                }`}
                style={{ width: `${limitPct}%` }}
              />
            </div>
          </div>

          {/* Recent Kantin Transactions */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <ShoppingBag className="w-3.5 h-3.5" />
              Riwayat Transaksi Kantin Terbaru
            </div>
            {transaksiKantin.length === 0 ? (
              <div className="py-6 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-400">
                Belum ada transaksi jajan di kantin.
              </div>
            ) : (
              transaksiKantin.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-3 text-xs p-3 rounded-xl bg-slate-50/80 border border-slate-100"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-800 truncate">
                      {t.items.map((i) => `${i.nama} (${i.qty}x)`).join(', ')}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {t.kodeTransaksi} · {formatDateTimeID(t.createdAt)}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-rose-600">-{formatRupiah(t.total)}</div>
                    <div className="text-[10px] text-slate-400">
                      Sisa {formatRupiah(t.saldoSesudah)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* 3. Tagihan Syahriah */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Tagihan Syahriah</h2>
              <p className="text-[11px] text-slate-400">
                Riwayat tagihan bulanan &amp; pembayaran langsung
              </p>
            </div>
          </div>

          {tagihanList.length === 0 ? (
            <div className="py-8 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-400">
              Belum ada tagihan syahriah untuk santri ini.
            </div>
          ) : (
            <div className="space-y-2.5">
              {tagihanList.map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-100 bg-slate-50/80 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                    <div className="font-bold text-slate-900">{inv.bulan}</div>
                    {inv.status !== 'Lunas' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-semibold">
                        <AlertCircle className="w-3 h-3" />
                        Belum Bayar
                      </span>
                    )}
                  </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {inv.kodeInvoice} ·{' '}
                      <span className="font-semibold text-slate-700">
                        {formatRupiah(inv.totalTagihan)}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      Jatuh tempo: {formatDateID(inv.jatuhTempo)}
                    </div>
                  </div>
                  {inv.status === 'Lunas' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-bold shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      LUNAS
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        setPaidMsg(null);
                        const res = await runAction('payTagihan', {
                          tagihanId: inv.id,
                          metodeBayar: 'QRIS',
                        });
                        if (res.ok) {
                          setPaidMsg(
                            `Pembayaran syahriah ${inv.bulan} (${inv.kodeInvoice}) berhasil dikonfirmasi!`
                          );
                        }
                      }}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors shrink-0"
                    >
                      Bayar QRIS
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4. Jadwal Sambang */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Jadwal Sambang Wali</h2>
              <p className="text-[11px] text-slate-400">
                Ajukan jadwal kunjungan &amp; pantau persetujuan pengurus
              </p>
            </div>
          </div>

          {/* Request Form from Portal Wali */}
          {db.sesiSambang.length > 0 && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSambangMsg(null);
                const chosenSesiId = reqSesiId || db.sesiSambang[0]?.id;
                const res = await runAction('createBooking', {
                  sesiId: chosenSesiId,
                  santriId: santri.id,
                  jumlahTamu: Number(reqTamu),
                  source: 'wali',
                });
                if (res.ok) {
                  setSambangMsg(
                    'Permintaan jadwal sambang terkirim! Menunggu persetujuan pengurus pondok.'
                  );
                } else {
                  setSambangMsg(res.error || 'Gagal mengajukan jadwal sambang.');
                }
              }}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-2.5"
            >
              <div className="text-[11px] font-bold text-slate-700">
                Ajukan Kunjungan Baru
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <select
                  value={reqSesiId || db.sesiSambang[0]?.id || ''}
                  onChange={(e) => setReqSesiId(e.target.value)}
                  className="sm:col-span-6 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                >
                  {db.sesiSambang.map((s) => (
                    <option key={s.id} value={s.id} disabled={s.terisi >= s.kuotaMaks}>
                      {s.hari}, {formatDateID(s.tanggal)} ({s.jam}) — Sisa {s.kuotaMaks - s.terisi}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={reqTamu}
                  onChange={(e) => setReqTamu(e.target.value)}
                  className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                  title="Jumlah tamu"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="sm:col-span-4 px-3 py-2 rounded-lg bg-cyan-600 text-white text-xs font-semibold hover:bg-cyan-700 disabled:opacity-50"
                >
                  Ajukan Sambang
                </button>
              </div>
              {sambangMsg && (
                <div className="text-[11px] font-medium text-emerald-700">{sambangMsg}</div>
              )}
            </form>
          )}

          {bookingList.length === 0 ? (
            <div className="py-6 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-400">
              Belum ada jadwal kunjungan terdaftar.
            </div>
          ) : (
            <div className="space-y-2.5">
              {bookingList.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900">
                      {b.hari}, {formatDateID(b.tanggal)} ({b.jam})
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                      Tiket: {b.kodeBooking} · {b.jumlahTamu} tamu
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold shrink-0 ${
                      b.status === 'Menunggu'
                        ? 'bg-amber-100 text-amber-800'
                        : b.status === 'Ditolak' || b.status === 'Dibatalkan'
                        ? 'bg-rose-100 text-rose-700'
                        : b.status === 'Selesai'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    {b.status === 'Menunggu' ? 'Menunggu ACC' : b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
