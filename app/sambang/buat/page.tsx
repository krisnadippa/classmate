'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CalendarDays, CalendarPlus, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { formatDateID } from '@/lib/format';

export default function BuatSesiSambangPage() {
  const { db, loading, busy, runAction } = usePondok();
  const [tanggal, setTanggal] = useState('2026-12-28');
  const [jam, setJam] = useState('08.00 - 10.00');
  const [kuotaMaks, setKuotaMaks] = useState('20');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat form sesi sambang...</div>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await runAction('createSesiSambang', {
      tanggal,
      jam,
      kuotaMaks: Number(kuotaMaks),
    });
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Gagal membuat sesi sambang.' });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `Sesi sambang ${formatDateID(tanggal)} (${jam}) berhasil dibuat dan tampil di Kalender & Portal Wali.`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Buat Sesi Sambang</h1>
          <p className="text-sm text-slate-500">
            Buka slot jadwal kunjungan baru agar dapat dipilih oleh wali di Portal Wali
          </p>
        </div>
        <Link
          href="/sambang"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <CalendarDays className="w-4 h-4 text-blue-600" />
          Lihat Kalender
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

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            Tanggal Kunjungan
          </label>
          <input
            type="date"
            required
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            Jam Sesi
          </label>
          <input
            type="text"
            required
            value={jam}
            onChange={(e) => setJam(e.target.value)}
            placeholder="08.00 - 10.00"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            Kuota Maksimal (Wali)
          </label>
          <input
            type="number"
            required
            min={1}
            max={200}
            value={kuotaMaks}
            onChange={(e) => setKuotaMaks(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          <CalendarPlus className="w-4 h-4" />
          Simpan Sesi
        </button>
      </form>

      {/* Active Sessions List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">
          Daftar Sesi Sambang Aktif ({db.sesiSambang.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {db.sesiSambang.map((sesi) => {
            const penuh = sesi.terisi >= sesi.kuotaMaks;
            return (
              <div
                key={sesi.id}
                className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">{sesi.hari}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      penuh ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {penuh ? 'PENUH' : 'TERSEDIA'}
                  </span>
                </div>
                <div className="text-xs text-slate-500">{formatDateID(sesi.tanggal)}</div>
                <div className="text-xs font-semibold text-blue-600 flex items-center gap-1 pt-0.5">
                  <Clock className="w-3.5 h-3.5" />
                  {sesi.jam}
                </div>
                <div className="text-[11px] text-slate-400 pt-1">
                  Terisi: {sesi.terisi} / {sesi.kuotaMaks} wali
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
