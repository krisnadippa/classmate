'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Tag, Settings, CalendarPlus, MessageCircle } from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { formatDateID, formatRupiah } from '@/lib/format';
import { TagihanSyahriah } from '@/lib/types';

function formatWaPhone(phone: string) {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  return digits;
}

function buildWaReminderUrl(inv: TagihanSyahriah, namaPondok: string) {
  const phone = formatWaPhone(inv.noWaWali);
  const text = [
    `Assalamu'alaikum Wr. Wb.`,
    `Pengingat Tagihan Syahriah *${namaPondok}*`,
    ``,
    `Nama Santri: *${inv.santriNama}*`,
    `No. Invoice: ${inv.kodeInvoice}`,
    `Periode: *${inv.bulan}*`,
    `Nominal: *${formatRupiah(inv.totalTagihan)}*`,
    `Jatuh Tempo: ${formatDateID(inv.jatuhTempo)}`,
    ``,
    `Mohon kesediaannya untuk melakukan pembayaran melalui Portal Wali atau Bendahara Pondok. Terima kasih.`,
  ].join('\n');
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export default function DaftarTagihanPage() {
  const { db, loading, busy, runAction } = usePondok();
  const [selectedBulan, setSelectedBulan] = useState<string>('ALL');
  const [nextBulan, setNextBulan] = useState('Januari 2027');
  const [nextJatuhTempo, setNextJatuhTempo] = useState('2027-01-10');
  const [batchMsg, setBatchMsg] = useState<string | null>(null);

  const bulanList = useMemo(() => {
    if (!db) return [];
    const seen = new Set<string>();
    for (const inv of db.tagihanSyahriah) {
      seen.add(inv.bulan);
    }
    return Array.from(seen);
  }, [db]);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat daftar tagihan...</div>;
  }

  const filteredInvoices =
    selectedBulan === 'ALL'
      ? db.tagihanSyahriah
      : db.tagihanSyahriah.filter((t) => t.bulan === selectedBulan);

  const activeSantriCount = db.santri.filter((s) => s.status === 'Aktif').length;

  const handlePay = async (tagihanId: string) => {
    await runAction('payTagihan', { tagihanId, metodeBayar: 'QRIS' });
  };

  const handleGenerateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setBatchMsg(null);
    const res = await runAction<{ added: number }>('generateTagihanBulanan', {
      bulan: nextBulan,
      jatuhTempo: nextJatuhTempo,
    });
    if (res.ok) {
      const added = res.data?.added ?? 0;
      setBatchMsg(
        added > 0
          ? `Berhasil menerbitkan ${added} tagihan ${nextBulan} secara otomatis untuk seluruh santri aktif.`
          : `Semua santri aktif sudah memiliki tagihan untuk periode ${nextBulan}.`
      );
      setSelectedBulan(nextBulan);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tagihan Syahriah Otomatis</h1>
          <p className="text-sm text-slate-500">
            Tagihan terbit otomatis dengan nominal seragam untuk seluruh santri aktif ({activeSantriCount} santri)
          </p>
        </div>
        <Link
          href="/pengaturan"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 shrink-0"
        >
          <Settings className="w-4 h-4 text-slate-500" />
          Ubah Nominal Seragam
        </Link>
      </div>

      {/* Uniform Tariff & Batch Month Generator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <Tag className="w-4 h-4 text-blue-400" />
            Tarif Syahriah Seragam (Semua Santri Sama)
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold">
              {formatRupiah(db.settings.nominalSyahriahDefault)}
              <span className="text-xs font-normal text-blue-100"> / bulan</span>
            </div>
            <p className="text-[11px] text-blue-100 mt-1">
              Santri baru otomatis mendapat tagihan bulan berjalan tanpa perlu input manual satu per satu.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleGenerateBatch}
          className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between gap-3"
        >
          <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <CalendarPlus className="w-4 h-4 text-blue-600" />
            Terbitkan Tagihan Bulan Berikutnya (Otomatis Semua Santri)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Periode Bulan
              </label>
              <input
                type="text"
                required
                value={nextBulan}
                onChange={(e) => setNextBulan(e.target.value)}
                placeholder="Januari 2027"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Jatuh Tempo
              </label>
              <input
                type="date"
                required
                value={nextJatuhTempo}
                onChange={(e) => setNextJatuhTempo(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              Terbitkan Semua
            </button>
          </div>
        </form>
      </div>

      {batchMsg && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{batchMsg}</span>
        </div>
      )}

      {/* Invoice Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-bold text-slate-900">
            Daftar Tagihan ({filteredInvoices.length})
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedBulan('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                selectedBulan === 'ALL'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Semua Bulan
            </button>
            {bulanList.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setSelectedBulan(b)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  selectedBulan === b
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Card List */}
        <div className="md:hidden space-y-3">
          {filteredInvoices.map((inv) => (
            <div
              key={inv.id}
              className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-2.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-slate-700">{inv.kodeInvoice}</span>
                <span
                  className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    inv.status === 'Lunas'
                      ? 'bg-emerald-50 text-emerald-700'
                      : inv.status === 'Terkirim'
                      ? 'bg-blue-50 text-blue-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {inv.status}
                </span>
              </div>
              <div>
                <div className="font-bold text-slate-900 text-sm">{inv.santriNama}</div>
                <div className="text-[11px] text-slate-500">
                  {inv.bulan} · Jatuh tempo {formatDateID(inv.jatuhTempo)}
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                <span className="text-sm font-bold text-slate-900">
                  {formatRupiah(inv.totalTagihan)}
                </span>
                {inv.status !== 'Lunas' ? (
                  <div className="flex items-center gap-1.5">
                    {formatWaPhone(inv.noWaWali) && (
                      <a
                        href={buildWaReminderUrl(inv, db.settings.namaPondok)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-green-50 text-green-700 border border-green-200 font-semibold"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WA
                      </a>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handlePay(inv.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Lunas
                    </button>
                  </div>
                ) : (
                  <span className="text-[11px] text-slate-400">{inv.metodeBayar || 'Lunas'}</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase text-[11px]">
                <th className="py-2.5 font-semibold">Invoice</th>
                <th className="py-2.5 font-semibold">Santri</th>
                <th className="py-2.5 font-semibold">Bulan</th>
                <th className="py-2.5 font-semibold">Nominal</th>
                <th className="py-2.5 font-semibold">Jatuh Tempo</th>
                <th className="py-2.5 font-semibold">Status</th>
                <th className="py-2.5 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/60">
                  <td className="py-3.5 font-mono font-semibold text-slate-700">
                    {inv.kodeInvoice}
                  </td>
                  <td className="py-3.5">
                    <div className="font-semibold text-slate-900">{inv.santriNama}</div>
                    <div className="text-[11px] text-slate-400">WA: {inv.noWaWali}</div>
                  </td>
                  <td className="py-3.5 text-slate-600">{inv.bulan}</td>
                  <td className="py-3.5 font-bold text-slate-900">
                    {formatRupiah(inv.totalTagihan)}
                  </td>
                  <td className="py-3.5 text-slate-500">{formatDateID(inv.jatuhTempo)}</td>
                  <td className="py-3.5">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        inv.status === 'Lunas'
                          ? 'bg-emerald-50 text-emerald-700'
                          : inv.status === 'Terkirim'
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-right">
                    {inv.status !== 'Lunas' ? (
                      <div className="inline-flex items-center justify-end gap-2">
                        {formatWaPhone(inv.noWaWali) && (
                          <a
                            href={buildWaReminderUrl(inv, db.settings.namaPondok)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-50 text-green-700 border border-green-200 font-semibold hover:bg-green-100 transition-colors"
                            title={`Kirim pengingat WhatsApp ke ${inv.noWaWali}`}
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            Ingatkan WA
                          </a>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handlePay(inv.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Tandai Lunas
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400">
                        {inv.metodeBayar || 'Lunas'}
                      </span>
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
