'use client';

import React, { useState } from 'react';
import { Settings, CheckCircle2 } from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { formatRibuan, parseRibuan } from '@/lib/format';

export default function PengaturanPage() {
  const { db, loading, busy, runAction } = usePondok();
  const [namaPondok, setNamaPondok] = useState('');
  const [alamatPondok, setAlamatPondok] = useState('');
  const [nominalSyahriahDefault, setNominalSyahriahDefault] = useState<string | null>(null);
  const [limitJajanDefault, setLimitJajanDefault] = useState<string | null>(null);
  const [targetSyahriahBulanan, setTargetSyahriahBulanan] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat pengaturan...</div>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    const res = await runAction('updateSettings', {
      namaPondok: namaPondok || db.settings.namaPondok,
      alamatPondok: alamatPondok || db.settings.alamatPondok,
      nominalSyahriahDefault: Number(
        nominalSyahriahDefault || db.settings.nominalSyahriahDefault
      ),
      limitJajanDefault: Number(limitJajanDefault || db.settings.limitJajanDefault),
      targetSyahriahBulanan: Number(
        targetSyahriahBulanan || db.settings.targetSyahriahBulanan
      ),
    });
    if (res.ok) setSaved(true);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pengaturan Pondok</h1>
        <p className="text-sm text-slate-500">
          Sesuaikan identitas pondok (termasuk nama di Kartu Santri) dan aturan default sistem
        </p>
      </div>

      {saved && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4" />
          <span>Pengaturan berhasil disimpan.</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            Nama Pondok Pesantren
          </label>
          <input
            type="text"
            defaultValue={db.settings.namaPondok}
            onChange={(e) => setNamaPondok(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            Alamat Pondok
          </label>
          <input
            type="text"
            defaultValue={db.settings.alamatPondok}
            onChange={(e) => setAlamatPondok(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Syahriah Default (Rp)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={
                nominalSyahriahDefault !== null
                  ? nominalSyahriahDefault
                    ? formatRibuan(nominalSyahriahDefault)
                    : ''
                  : formatRibuan(db.settings.nominalSyahriahDefault)
              }
              onChange={(e) => setNominalSyahriahDefault(parseRibuan(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Limit Jajan Harian (Rp)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={
                limitJajanDefault !== null
                  ? limitJajanDefault
                    ? formatRibuan(limitJajanDefault)
                    : ''
                  : formatRibuan(db.settings.limitJajanDefault)
              }
              onChange={(e) => setLimitJajanDefault(parseRibuan(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Target Syahriah Bulanan (Rp)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={
                targetSyahriahBulanan !== null
                  ? targetSyahriahBulanan
                    ? formatRibuan(targetSyahriahBulanan)
                    : ''
                  : formatRibuan(db.settings.targetSyahriahBulanan)
              }
              onChange={(e) => setTargetSyahriahBulanan(parseRibuan(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
            />
          </div>
        </div>
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
          >
            <Settings className="w-4 h-4" />
            Simpan Pengaturan
          </button>
        </div>
      </form>
    </div>
  );
}
