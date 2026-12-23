'use client';

import React, { useState } from 'react';
import { Plus, Package } from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { formatRupiah, formatRibuan, parseRibuan } from '@/lib/format';
import { ProdukKantin } from '@/lib/types';

export default function ProdukKantinPage() {
  const { db, loading, busy, runAction } = usePondok();
  const [nama, setNama] = useState('');
  const [kategori, setKategori] = useState<ProdukKantin['kategori']>('Makanan');
  const [harga, setHarga] = useState('');
  const [stok, setStok] = useState('30');

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat produk kantin...</div>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await runAction('addProdukKantin', {
      nama,
      kategori,
      harga: Number(harga),
      stok: Number(stok),
    });
    if (res.ok) {
      setNama('');
      setHarga('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Produk & Stok Kantin</h1>
        <p className="text-sm text-slate-500">
          Kelola daftar barang kantin yang otomatis berkurang stoknya saat dibeli santri
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs grid grid-cols-1 md:grid-cols-5 gap-4 items-end"
      >
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Nama Produk</label>
          <input
            type="text"
            required
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Contoh: Teh Manis Hangat"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Kategori</label>
          <select
            value={kategori}
            onChange={(e) => setKategori(e.target.value as ProdukKantin['kategori'])}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="Makanan">Makanan</option>
            <option value="Minuman">Minuman</option>
            <option value="Alat Tulis">Alat Tulis</option>
            <option value="Kebutuhan">Kebutuhan</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Harga (Rp)</label>
          <input
            type="text"
            inputMode="numeric"
            required
            value={harga ? formatRibuan(harga) : ''}
            onChange={(e) => setHarga(parseRibuan(e.target.value))}
            placeholder="4.000"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
          />
        </div>
        <div className="flex gap-2">
          <div className="w-24">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Stok</label>
            <input
              type="number"
              required
              min={1}
              value={stok}
              onChange={(e) => setStok(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            Tambah
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <Package className="w-4 h-4 text-blue-600" />
          <h2 className="text-base font-bold text-slate-900">
            Daftar Produk ({db.produkKantin.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase text-[11px]">
                <th className="py-2 font-semibold">Kode</th>
                <th className="py-2 font-semibold">Nama Produk</th>
                <th className="py-2 font-semibold">Kategori</th>
                <th className="py-2 font-semibold">Harga</th>
                <th className="py-2 font-semibold">Sisa Stok</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {db.produkKantin.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 font-mono font-semibold text-slate-600">{p.kode}</td>
                  <td className="py-3 font-semibold text-slate-900">{p.nama}</td>
                  <td className="py-3 text-slate-500">{p.kategori}</td>
                  <td className="py-3 font-bold text-blue-600">{formatRupiah(p.harga)}</td>
                  <td className="py-3 font-semibold text-slate-700">{p.stok}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
