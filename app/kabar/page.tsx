'use client';

import React, { useState } from 'react';
import { HeartPulse, Plus, CheckCircle2 } from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { formatDateID } from '@/lib/format';
import { KesehatanStatus } from '@/lib/types';

export default function KabarSantriPage() {
  const { db, loading, busy, runAction } = usePondok();
  const [santriId, setSantriId] = useState('');
  const [kesehatan, setKesehatan] = useState<KesehatanStatus>('SEHAT');
  const [catatanKesehatan, setCatatanKesehatan] = useState('Kondisi sehat dan aktif.');
  const [hafalan, setHafalan] = useState('');
  const [kegiatan, setKegiatan] = useState('');
  const [okMsg, setOkMsg] = useState<string | null>(null);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat kabar santri...</div>;
  }

  const activeId = santriId || db.santri[0]?.id || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOkMsg(null);
    const res = await runAction('addKabar', {
      santriId: activeId,
      kesehatan,
      catatanKesehatan,
      hafalan: hafalan || '-',
      kegiatan: kegiatan || '-',
    });
    if (res.ok) {
      setOkMsg('Kabar santri berhasil disimpan dan langsung tampil di Portal Wali.');
      setHafalan('');
      setKegiatan('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Kabar Santri (Kesehatan, Hafalan & Kegiatan)</h1>
        <p className="text-sm text-slate-500">
          Catat kondisi harian santri agar wali dapat memantau langsung tanpa perlu menelepon pengurus
        </p>
      </div>

      {okMsg && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4" />
          <span>{okMsg}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4"
      >
        <h2 className="text-base font-bold text-slate-900">Input Kabar Harian</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Santri</label>
            <select
              value={activeId}
              onChange={(e) => setSantriId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              {db.santri.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama} ({s.kamar})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Status Kesehatan
            </label>
            <select
              value={kesehatan}
              onChange={(e) => setKesehatan(e.target.value as KesehatanStatus)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="SEHAT">SEHAT</option>
              <option value="SAKIT RINGAN">SAKIT RINGAN</option>
              <option value="ISTIRAHAT">ISTIRAHAT</option>
              <option value="DIRUJUK">DIRUJUK</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Capaian Hafalan
            </label>
            <input
              type="text"
              value={hafalan}
              onChange={(e) => setHafalan(e.target.value)}
              placeholder="Contoh: Juz 29 (Al-Qalam 1-20)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Kegiatan Hari Ini
            </label>
            <input
              type="text"
              value={kegiatan}
              onChange={(e) => setKegiatan(e.target.value)}
              placeholder="Contoh: Futsal Sore & Kajian Kitab"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Catatan Kesehatan
            </label>
            <input
              type="text"
              value={catatanKesehatan}
              onChange={(e) => setCatatanKesehatan(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            Simpan Kabar Santri
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <HeartPulse className="w-4 h-4 text-blue-600" />
          <h2 className="text-base font-bold text-slate-900">Riwayat Kabar Terbaru</h2>
        </div>
        <div className="space-y-3">
          {db.kabarSantri.map((k) => (
            <div
              key={k.id}
              className="p-4 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 text-sm">{k.santriNama}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      k.kesehatan === 'SEHAT'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {k.kesehatan}
                  </span>
                  <span className="text-[11px] text-slate-400">{formatDateID(k.tanggal)}</span>
                </div>
                <div className="text-xs text-slate-600">
                  <strong>Hafalan:</strong> {k.hafalan} · <strong>Kegiatan:</strong> {k.kegiatan}
                </div>
                <div className="text-[11px] text-slate-400">{k.catatanKesehatan}</div>
              </div>
              <div className="text-[11px] text-slate-400 shrink-0">Oleh: {k.petugas}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
