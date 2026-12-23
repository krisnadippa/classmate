'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  CalendarCheck2,
  CheckCircle2,
  FileText,
  HeartPulse,
  IdCard,
  Plus,
  ShoppingBag,
  Wallet,
  CalendarClock,
} from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { formatDateID, formatDateTimeID, formatRupiah } from '@/lib/format';
import { AbsensiStatus } from '@/lib/types';

export default function DetailSantriPage() {
  const params = useParams<{ id: string }>();
  const { db, loading, busy, runAction } = usePondok();

  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [sesi, setSesi] = useState('KBM & Tahfidz Harian');
  const [status, setStatus] = useState<AbsensiStatus>('Hadir');
  const [catatan, setCatatan] = useState('');
  const [okMsg, setOkMsg] = useState<string | null>(null);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat detail santri...</div>;
  }

  const santri = db.santri.find((s) => s.id === params.id);
  if (!santri) {
    return (
      <div className="space-y-4">
        <Link
          href="/santri"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Data Santri
        </Link>
        <div className="p-6 rounded-2xl bg-white border border-slate-200 text-sm text-slate-600">
          Data santri tidak ditemukan.
        </div>
      </div>
    );
  }

  const absensiList = (db.absensiSantri || []).filter((a) => a.santriId === santri.id);
  const hadirCount = absensiList.filter((a) => a.status === 'Hadir').length;
  const izinCount = absensiList.filter((a) => a.status === 'Izin').length;
  const sakitCount = absensiList.filter((a) => a.status === 'Sakit').length;
  const alphaCount = absensiList.filter((a) => a.status === 'Alpha').length;
  const hadirPct =
    absensiList.length > 0 ? Math.round((hadirCount / absensiList.length) * 100) : 100;

  const kabarList = db.kabarSantri.filter((k) => k.santriId === santri.id);
  const trxList = db.transaksiKantin.filter((t) => t.santriId === santri.id);
  const tagihanList = db.tagihanSyahriah.filter((t) => t.santriId === santri.id);
  const sambangList = db.bookingSambang.filter((b) => b.santriId === santri.id);

  const initials = santri.nama
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  const handleAddAbsensi = async (e: React.FormEvent) => {
    e.preventDefault();
    setOkMsg(null);
    const res = await runAction('addAbsensi', {
      santriId: santri.id,
      tanggal,
      sesi,
      status,
      catatan: catatan || '-',
    });
    if (res.ok) {
      setOkMsg(`Kehadiran (${status}) berhasil dicatat untuk ${santri.nama}.`);
      setCatatan('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/santri"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Data Santri
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href={`/santri/kartu?id=${santri.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <IdCard className="w-4 h-4 text-blue-600" />
            Lihat Kartu
          </Link>
          <Link
            href="/santri/topup"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
          >
            <Wallet className="w-4 h-4" />
            Top Up Saldo
          </Link>
        </div>
      </div>

      {/* Student Profile Header */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 font-bold text-xl flex items-center justify-center overflow-hidden shrink-0 border border-blue-100">
            {santri.fotoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={santri.fotoUrl} alt={santri.nama} className="w-full h-full object-cover" />
            ) : (
              initials
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">{santri.nama}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                {santri.status}
              </span>
            </div>
            <div className="text-xs text-slate-500 mt-1">
              NIS <span className="font-mono font-semibold text-slate-700">{santri.nis}</span> ·
              Barcode{' '}
              <span className="font-mono font-semibold text-blue-600">{santri.barcode}</span>
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              {santri.asrama} · {santri.kamar} · Kelas {santri.kelas} · Wali: {santri.namaWali} (
              {santri.noWaWali})
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div className="text-[10px] font-semibold uppercase text-slate-400">Saldo Aktif</div>
            <div className="text-base font-bold text-emerald-600 mt-0.5">
              {formatRupiah(santri.saldo)}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div className="text-[10px] font-semibold uppercase text-slate-400">Total Hadir</div>
            <div className="text-base font-bold text-blue-600 mt-0.5">
              {hadirCount}× ({hadirPct}%)
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div className="text-[10px] font-semibold uppercase text-slate-400">Jajan Kantin</div>
            <div className="text-base font-bold text-slate-800 mt-0.5">{trxList.length}×</div>
          </div>
        </div>
      </div>

      {/* Attendance Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <CalendarCheck2 className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">Catat Kehadiran Santri</h2>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-100">
              <div className="text-lg font-bold text-emerald-700">{hadirCount}</div>
              <div className="text-[10px] font-semibold text-emerald-600">Hadir</div>
            </div>
            <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-100">
              <div className="text-lg font-bold text-blue-700">{izinCount}</div>
              <div className="text-[10px] font-semibold text-blue-600">Izin</div>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-100">
              <div className="text-lg font-bold text-amber-700">{sakitCount}</div>
              <div className="text-[10px] font-semibold text-amber-600">Sakit</div>
            </div>
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-100">
              <div className="text-lg font-bold text-rose-700">{alphaCount}</div>
              <div className="text-[10px] font-semibold text-rose-600">Alpha</div>
            </div>
          </div>

          {okMsg && (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{okMsg}</span>
            </div>
          )}

          <form onSubmit={handleAddAbsensi} className="space-y-3 pt-1">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Tanggal
                </label>
                <input
                  type="date"
                  required
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as AbsensiStatus)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option value="Hadir">Hadir</option>
                  <option value="Izin">Izin</option>
                  <option value="Sakit">Sakit</option>
                  <option value="Alpha">Alpha</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Kegiatan / Sesi
              </label>
              <input
                type="text"
                required
                value={sesi}
                onChange={(e) => setSesi(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Catatan (opsional)
              </label>
              <input
                type="text"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Misal: Hadir tepat waktu"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              Simpan Kehadiran
            </button>
          </form>
        </div>

        {/* Attendance Log */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            Riwayat Kehadiran ({absensiList.length})
          </h2>
          {absensiList.length === 0 ? (
            <div className="py-8 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-400">
              Belum ada catatan kehadiran untuk santri ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase text-[11px]">
                    <th className="py-2 font-semibold">Tanggal</th>
                    <th className="py-2 font-semibold">Sesi</th>
                    <th className="py-2 font-semibold">Status</th>
                    <th className="py-2 font-semibold">Catatan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {absensiList.map((a) => (
                    <tr key={a.id}>
                      <td className="py-2.5 font-medium text-slate-700">
                        {formatDateID(a.tanggal)}
                      </td>
                      <td className="py-2.5 text-slate-600">{a.sesi}</td>
                      <td className="py-2.5">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            a.status === 'Hadir'
                              ? 'bg-emerald-50 text-emerald-700'
                              : a.status === 'Izin'
                              ? 'bg-blue-50 text-blue-700'
                              : a.status === 'Sakit'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {a.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-slate-500">{a.catatan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* 3 Activity Cards: Kantin, Syahriah, Kabar & Sambang */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Kantin */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Transaksi Kantin ({trxList.length})
            </h3>
          </div>
          {trxList.length === 0 ? (
            <p className="text-xs text-slate-400">Belum ada transaksi kantin.</p>
          ) : (
            <div className="space-y-2">
              {trxList.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs flex justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-800 truncate">
                      {t.items.map((i) => i.nama).join(', ')}
                    </div>
                    <div className="text-[10px] text-slate-400">{formatDateTimeID(t.createdAt)}</div>
                  </div>
                  <span className="font-bold text-rose-600 shrink-0">-{formatRupiah(t.total)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Syahriah */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Tagihan Syahriah ({tagihanList.length})
            </h3>
          </div>
          {tagihanList.length === 0 ? (
            <p className="text-xs text-slate-400">Belum ada tagihan syahriah.</p>
          ) : (
            <div className="space-y-2">
              {tagihanList.slice(0, 4).map((inv) => (
                <div
                  key={inv.id}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-semibold text-slate-800">{inv.bulan}</div>
                    <div className="text-[10px] text-slate-400">
                      {formatRupiah(inv.totalTagihan)}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      inv.status === 'Lunas'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {inv.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Kabar & Sambang */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <HeartPulse className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Kabar &amp; Sambang ({kabarList.length} / {sambangList.length})
            </h3>
          </div>
          {kabarList[0] ? (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
              <div className="font-semibold text-slate-800">
                Kesehatan: <span className="text-emerald-600">{kabarList[0].kesehatan}</span>
              </div>
              <div className="text-slate-600">Hafalan: {kabarList[0].hafalan}</div>
              <div className="text-slate-500">Kegiatan: {kabarList[0].kegiatan}</div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">Belum ada kabar santri.</p>
          )}
          {sambangList[0] && (
            <div className="p-3 rounded-xl bg-cyan-50/50 border border-cyan-100 text-xs flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-cyan-600 shrink-0" />
              <div className="min-w-0">
                <div className="font-semibold text-slate-800 truncate">
                  Sambang: {sambangList[0].hari}, {formatDateID(sambangList[0].tanggal)}
                </div>
                <div className="text-[10px] text-slate-500">
                  Status: {sambangList[0].status} ({sambangList[0].jumlahTamu} tamu)
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
