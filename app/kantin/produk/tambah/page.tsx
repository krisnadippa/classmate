'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plus, AlertCircle } from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { formatRibuan, parseRibuan } from '@/lib/format';
import { ProdukKantin } from '@/lib/types';

export default function TambahProdukKantinPage() {
  const router = useRouter();
  const { db, loading, busy, runAction } = usePondok();
  const [nama, setNama] = useState('');
  const [kategori, setKategori] = useState<ProdukKantin['kategori']>('Makanan');
  const [harga, setHarga] = useState('');
  const [stok, setStok] = useState('30');
  const [errMsg, setErrMsg] = useState<string | null>(null);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat form produk...</div>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrMsg(null);
    const hargaNum = Number(harga || 0);
    const stokNum = Number(stok || 0);

    if (!nama.trim()) {
      setErrMsg('Nama produk wajib diisi.');
      return;
    }
    if (hargaNum < 500) {
      setErrMsg('Harga produk minimal Rp 500.');
      return;
    }
    if (stokNum < 1) {
      setErrMsg('Stok awal minimal 1.');
      return;
    }

    const res = await runAction('addProdukKantin', {
      nama: nama.trim(),
      kategori,
      harga: hargaNum,
      stok: stokNum,
    });
    if (!res.ok) {
      setErrMsg(res.error || 'Gagal menambah produk.');
      return;
    }
    router.push('/kantin/produk');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tambah Produk Kantin</h1>
          <p className="text-sm text-slate-500">
            Tambahkan menu atau barang baru ke sistem kasir kantin
          </p>
        </div>
        <Link
          href="/kantin/produk"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali
        </Link>
      </div>

      {errMsg && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errMsg}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            Nama Produk *
          </label>
          <input
            type="text"
            required
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Contoh: Teh Manis Hangat"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Harga (Rp) *
            </label>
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
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Stok *</label>
            <input
              type="number"
              required
              min={1}
              value={stok}
              onChange={(e) => setStok(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <Link
            href="/kantin/produk"
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            Simpan Produk
          </button>
        </div>
      </form>
    </div>
  );
}
