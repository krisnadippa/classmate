'use client';

import React, { useMemo, useState } from 'react';
import { Wallet, CheckCircle2, AlertCircle, Search, UserCheck, X } from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { formatDateTimeID, formatRupiah, formatRibuan, parseRibuan } from '@/lib/format';

export default function TopUpSaldoPage() {
  const { db, loading, busy, runAction } = usePondok();
  const [santriId, setSantriId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [nominal, setNominal] = useState('100000');
  const [metode, setMetode] = useState<'Tunai Bendahara' | 'Transfer Bank' | 'QRIS Wali'>('Tunai Bendahara');
  const [catatan, setCatatan] = useState('Titipan uang saku');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const filteredSantri = useMemo(() => {
    if (!db) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return db.santri.slice(0, 8);
    return db.santri
      .filter(
        (s) =>
          s.nama.toLowerCase().includes(q) ||
          s.nis.toLowerCase().includes(q) ||
          s.barcode.toLowerCase().includes(q) ||
          s.kamar.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [db, searchQuery]);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat halaman top up...</div>;
  }

  const activeId = santriId || db.santri[0]?.id || '';
  const selectedSantri = db.santri.find((s) => s.id === activeId);
  const amountNum = Number(nominal || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await runAction('topUpSaldo', {
      santriId: activeId,
      nominal: amountNum,
      metode,
      catatan,
    });
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Gagal top up saldo' });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `Top up ${formatRupiah(amountNum)} untuk ${selectedSantri?.nama} berhasil! Saldo otomatis bertambah.`,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Top Up Saldo Uang Saku</h1>
        <p className="text-sm text-slate-500">
          Tambah saldo kartu santri secara langsung — otomatis terhubung dengan Kantin POS dan Portal Wali
        </p>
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

      {/* 2-column layout matching reference Create Invoice */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">Informasi Top Up</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Cari &amp; Pilih Santri
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setDropdownOpen(true)}
                  onBlur={() => setTimeout(() => setDropdownOpen(false), 150)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setDropdownOpen(true);
                  }}
                  placeholder="Cari nama, NIS, atau barcode..."
                  className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setDropdownOpen(true);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                    aria-label="Hapus pencarian"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {dropdownOpen && (
                <div className="absolute z-20 mt-1.5 w-full max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg divide-y divide-slate-100">
                  {filteredSantri.length === 0 ? (
                    <div className="px-3.5 py-3 text-xs text-slate-400 text-center">
                      Santri &ldquo;{searchQuery}&rdquo; tidak ditemukan.
                    </div>
                  ) : (
                    filteredSantri.map((s) => {
                      const isSelected = s.id === activeId;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setSantriId(s.id);
                            setSearchQuery('');
                            setDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3.5 py-2.5 text-xs flex items-center justify-between gap-2 hover:bg-blue-50/70 transition-colors ${
                            isSelected ? 'bg-blue-50' : ''
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 truncate">{s.nama}</div>
                            <div className="text-[11px] font-mono text-slate-400 truncate">
                              {s.barcode} · NIS {s.nis} · {s.kamar}
                            </div>
                          </div>
                          <span className="font-bold text-emerald-600 shrink-0">
                            {formatRupiah(s.saldo)}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              )}

              {selectedSantri && (
                <div className="mt-2 flex items-center justify-between px-3 py-2 rounded-xl bg-blue-50/70 border border-blue-200/70 text-xs">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <UserCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="font-semibold text-slate-800 truncate">
                      {selectedSantri.nama}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 shrink-0">
                      ({selectedSantri.barcode})
                    </span>
                  </div>
                  <span className="font-bold text-emerald-700 shrink-0 ml-2">
                    {formatRupiah(selectedSantri.saldo)}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Metode Pembayaran
              </label>
              <select
                value={metode}
                onChange={(e) => setMetode(e.target.value as typeof metode)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="Tunai Bendahara">Tunai Bendahara</option>
                <option value="Transfer Bank">Transfer Bank</option>
                <option value="QRIS Wali">QRIS Wali</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Nominal Top Up (Rp)
              </label>
              <input
                type="text"
                inputMode="numeric"
                required
                value={nominal ? formatRibuan(nominal) : ''}
                onChange={(e) => setNominal(parseRibuan(e.target.value))}
                placeholder="100.000"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
              <div className="flex gap-2 mt-2">
                {[50000, 100000, 200000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setNominal(String(v))}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-700"
                  >
                    +{formatRupiah(v)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Catatan</label>
              <input
                type="text"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900">Ringkasan Saldo</h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Saldo Saat Ini</span>
                <span className="font-semibold text-slate-800">
                  {formatRupiah(selectedSantri?.saldo || 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Nominal Top Up</span>
                <span className="font-semibold text-emerald-600">+{formatRupiah(amountNum)}</span>
              </div>
              <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                <span className="font-bold text-slate-900">Saldo Setelah Top Up</span>
                <span className="text-lg font-bold text-blue-600">
                  {formatRupiah((selectedSantri?.saldo || 0) + amountNum)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
            >
              <Wallet className="w-4 h-4" />
              Proses Top Up Saldo
            </button>
          </div>
        </div>
      </form>

      {/* History */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 mb-4">Riwayat Top Up Saldo</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase text-[11px]">
                <th className="py-2 font-semibold">Kode</th>
                <th className="py-2 font-semibold">Santri</th>
                <th className="py-2 font-semibold">Metode</th>
                <th className="py-2 font-semibold">Nominal</th>
                <th className="py-2 font-semibold">Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {db.topUpSaldo.map((t) => (
                <tr key={t.id}>
                  <td className="py-3 font-mono font-semibold text-slate-700">{t.kodeTopUp}</td>
                  <td className="py-3 font-semibold text-slate-800">{t.santriNama}</td>
                  <td className="py-3 text-slate-600">{t.metode}</td>
                  <td className="py-3 font-bold text-emerald-600">+{formatRupiah(t.nominal)}</td>
                  <td className="py-3 text-slate-500">{formatDateTimeID(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
