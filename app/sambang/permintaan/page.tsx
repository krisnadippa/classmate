'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CalendarDays, CheckCircle2, XCircle, Inbox, AlertCircle } from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { formatDateID } from '@/lib/format';
import { BookingSambang } from '@/lib/types';

export default function PermintaanSambangWaliPage() {
  const { db, loading, busy, runAction } = usePondok();
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat permintaan sambang wali...</div>;
  }

  const updateStatus = async (bookingId: string, status: BookingSambang['status'], msg: string) => {
    setFeedback(null);
    const res = await runAction('updateBookingStatus', { bookingId, status });
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Gagal memperbarui status.' });
      return;
    }
    setFeedback({ type: 'ok', text: msg });
  };

  const pendingRequests = db.bookingSambang.filter((b) => b.status === 'Menunggu');
  const otherBookings = db.bookingSambang.filter((b) => b.status !== 'Menunggu');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Permintaan Sambang dari Portal Wali</h1>
          <p className="text-sm text-slate-500">
            Setujui atau tolak pengajuan kunjungan dari wali santri, lalu pantau check-in pos gerbang
          </p>
        </div>
        <Link
          href="/sambang"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <CalendarDays className="w-4 h-4 text-blue-600" />
          Kalender Sambang
        </Link>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-medium ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Pending Requests from Portal Wali */}
      <div className="bg-white rounded-2xl border border-amber-200/80 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Inbox className="w-4 h-4 text-amber-600" />
            Menunggu Persetujuan ({pendingRequests.length})
          </h2>
        </div>

        {pendingRequests.length === 0 ? (
          <div className="py-6 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-400">
            Tidak ada permintaan sambang baru dari Portal Wali.
          </div>
        ) : (
          <div className="space-y-3">
            {pendingRequests.map((b) => (
              <div
                key={b.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-amber-50/50 border border-amber-200/70 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-700">{b.kodeBooking}</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                      Request Wali
                    </span>
                  </div>
                  <div className="font-bold text-slate-900 text-sm mt-1">
                    {b.santriNama}{' '}
                    <span className="font-normal text-slate-500">· Wali: {b.namaWali}</span>
                  </div>
                  <div className="text-slate-600 mt-0.5">
                    Jadwal: {b.hari}, {formatDateID(b.tanggal)} ({b.jam}) · {b.jumlahTamu} tamu
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      updateStatus(
                        b.id,
                        'Ditolak',
                        `Permintaan ${b.kodeBooking} (${b.santriNama}) ditolak.`
                      )
                    }
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-rose-200 text-rose-600 font-semibold hover:bg-rose-50 disabled:opacity-50"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Tolak
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      updateStatus(
                        b.id,
                        'Terjadwal',
                        `Permintaan ${b.kodeBooking} (${b.santriNama}) disetujui dan masuk jadwal.`
                      )
                    }
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Setujui
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Approved / History Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">
          Daftar Kunjungan Terjadwal &amp; Riwayat ({otherBookings.length})
        </h2>
        {/* Mobile Card List */}
        <div className="md:hidden space-y-3">
          {otherBookings.map((b) => (
            <div
              key={b.id}
              className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-2 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-slate-700">{b.kodeBooking}</span>
                <span
                  className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                    b.status === 'Check-In'
                      ? 'bg-blue-50 text-blue-700'
                      : b.status === 'Selesai'
                      ? 'bg-emerald-50 text-emerald-700'
                      : b.status === 'Dibatalkan' || b.status === 'Ditolak'
                      ? 'bg-rose-50 text-rose-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {b.status}
                </span>
              </div>
              <div>
                <div className="font-bold text-slate-900 text-sm">{b.santriNama}</div>
                <div className="text-[11px] text-slate-500">
                  {b.namaWali} · {b.jumlahTamu} tamu
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {b.hari}, {formatDateID(b.tanggal)} ({b.jam})
                </div>
              </div>
              {(b.status === 'Terjadwal' || b.status === 'Check-In') && (
                <div className="pt-2 border-t border-slate-200/70 flex justify-end">
                  {b.status === 'Terjadwal' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        updateStatus(b.id, 'Check-In', `${b.santriNama} sudah Check-In di gerbang.`)
                      }
                      className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold"
                    >
                      Check-In
                    </button>
                  )}
                  {b.status === 'Check-In' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        updateStatus(b.id, 'Selesai', `Kunjungan ${b.santriNama} selesai.`)
                      }
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold"
                    >
                      Selesai
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase text-[11px]">
                <th className="py-2 font-semibold">Kode</th>
                <th className="py-2 font-semibold">Santri &amp; Wali</th>
                <th className="py-2 font-semibold">Jadwal</th>
                <th className="py-2 font-semibold">Tamu</th>
                <th className="py-2 font-semibold">Status</th>
                <th className="py-2 font-semibold text-right">Aksi Pos Gerbang</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {otherBookings.map((b) => (
                <tr key={b.id}>
                  <td className="py-3 font-mono font-semibold text-slate-700">{b.kodeBooking}</td>
                  <td className="py-3">
                    <div className="font-semibold text-slate-900">{b.santriNama}</div>
                    <div className="text-[11px] text-slate-400">{b.namaWali}</div>
                  </td>
                  <td className="py-3 text-slate-600">
                    {b.hari}, {formatDateID(b.tanggal)} ({b.jam})
                  </td>
                  <td className="py-3 text-slate-700">{b.jumlahTamu} org</td>
                  <td className="py-3">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        b.status === 'Check-In'
                          ? 'bg-blue-50 text-blue-700'
                          : b.status === 'Selesai'
                          ? 'bg-emerald-50 text-emerald-700'
                          : b.status === 'Dibatalkan' || b.status === 'Ditolak'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="py-3 text-right space-x-1.5">
                    {b.status === 'Terjadwal' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          updateStatus(b.id, 'Check-In', `${b.santriNama} sudah Check-In di gerbang.`)
                        }
                        className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 font-semibold hover:bg-blue-100"
                      >
                        Check-In
                      </button>
                    )}
                    {b.status === 'Check-In' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          updateStatus(b.id, 'Selesai', `Kunjungan ${b.santriNama} selesai.`)
                        }
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-semibold hover:bg-emerald-100"
                      >
                        Selesai
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
