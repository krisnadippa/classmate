'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { CalendarCheck2, CheckCircle2, AlertCircle, Search, Users } from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { AbsensiStatus } from '@/lib/types';

const STATUS_OPTIONS: { value: AbsensiStatus; label: string; activeClass: string }[] = [
  { value: 'Hadir', label: 'Hadir', activeClass: 'bg-emerald-600 text-white border-emerald-600' },
  { value: 'Izin', label: 'Izin', activeClass: 'bg-blue-600 text-white border-blue-600' },
  { value: 'Sakit', label: 'Sakit', activeClass: 'bg-amber-500 text-white border-amber-500' },
  { value: 'Alpha', label: 'Alpha', activeClass: 'bg-rose-600 text-white border-rose-600' },
];

export default function AbsensiSantriPage() {
  const { db, loading, busy, runAction } = usePondok();
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [sesi, setSesi] = useState('KBM & Tahfidz Harian');
  const [search, setSearch] = useState('');
  const [overrides, setOverrides] = useState<Record<string, AbsensiStatus>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const activeSantri = useMemo(() => {
    if (!db) return [];
    return db.santri.filter((s) => s.status === 'Aktif');
  }, [db]);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat absensi santri...</div>;
  }

  const getStatus = (santriId: string): AbsensiStatus => overrides[santriId] || 'Hadir';

  const filteredSantri = activeSantri.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      s.nama.toLowerCase().includes(q) ||
      s.nis.toLowerCase().includes(q) ||
      s.kamar.toLowerCase().includes(q) ||
      s.kelas.toLowerCase().includes(q)
    );
  });

  const summary = activeSantri.reduce(
    (acc, s) => {
      const st = getStatus(s.id);
      acc[st] += 1;
      return acc;
    },
    { Hadir: 0, Izin: 0, Sakit: 0, Alpha: 0 } as Record<AbsensiStatus, number>
  );

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const records = activeSantri.map((s) => ({
      santriId: s.id,
      status: getStatus(s.id),
      catatan: notes[s.id] || '-',
    }));
    const res = await runAction<{ savedCount: number }>('addAbsensiBatch', {
      tanggal,
      sesi,
      records,
    });
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Gagal menyimpan absensi.' });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `Absensi ${res.data?.savedCount ?? records.length} santri untuk ${sesi} (${tanggal}) berhasil disimpan!`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Absensi Semua Santri</h1>
          <p className="text-sm text-slate-500">
            Semua santri otomatis berstatus <strong>Hadir</strong> secara default — cukup ubah jika ada yang Izin, Sakit, atau Alpha
          </p>
        </div>
        <Link
          href="/santri"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 shrink-0"
        >
          <Users className="w-4 h-4 text-blue-600" />
          List Santri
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

      <form onSubmit={handleSaveAll} className="space-y-5">
        {/* Session Controls & Summary */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Tanggal</label>
            <input
              type="date"
              required
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="lg:col-span-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Sesi / Kegiatan
            </label>
            <input
              type="text"
              required
              value={sesi}
              onChange={(e) => setSesi(e.target.value)}
              placeholder="KBM & Tahfidz Harian"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="lg:col-span-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5 text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold">
                Hadir: {summary.Hadir}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold">
                Izin: {summary.Izin}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 font-bold">
                Sakit: {summary.Sakit}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-bold">
                Alpha: {summary.Alpha}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOverrides({})}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline"
            >
              Reset Semua Hadir
            </button>
          </div>
        </div>

        {/* Santri Attendance List */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">
              Daftar Santri Aktif ({filteredSantri.length})
            </h2>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, NIS, kamar..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredSantri.map((s) => {
              const current = getStatus(s.id);
              return (
                <div
                  key={s.id}
                  className="py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/santri/${s.id}`}
                      className="text-sm font-bold text-slate-900 hover:text-blue-600"
                    >
                      {s.nama}
                    </Link>
                    <div className="text-[11px] text-slate-400">
                      NIS {s.nis} · {s.kamar} · Kelas {s.kelas}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-xl border border-slate-200 p-0.5 bg-slate-50 gap-1">
                      {STATUS_OPTIONS.map((opt) => {
                        const active = current === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              setOverrides((prev) => ({ ...prev, [s.id]: opt.value }))
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                              active
                                ? opt.activeClass
                                : 'bg-transparent text-slate-600 border-transparent hover:bg-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    <input
                      type="text"
                      value={notes[s.id] || ''}
                      onChange={(e) =>
                        setNotes((prev) => ({ ...prev, [s.id]: e.target.value }))
                      }
                      placeholder="Catatan (opsional)"
                      className="w-full sm:w-44 px-3 py-1.5 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={busy || activeSantri.length === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              <CalendarCheck2 className="w-4 h-4" />
              {busy ? 'Menyimpan...' : `Simpan Absensi (${activeSantri.length} Santri)`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
