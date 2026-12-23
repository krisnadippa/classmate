'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { formatRibuan, parseRibuan } from '@/lib/format';
import { ProdukKantin } from '@/lib/types';

export default function EditProdukKantinPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { db, loading, busy, runAction } = usePondok();

  const existing = db?.produkKantin.find((p) => p.id === params.id);

  const [nama, setNama] = useState<string | null>(null);
  const [kategori, setKategori] = useState<ProdukKantin['kategori'] | null>(null);
  const [harga, setHarga] = useState<string | null>(null);
  const [stok, setStok] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat data produk...</div>;
  }

  if (!existing) {
    return (
      <div className="space-y-4">
        <Link href="/kantin/produk" className="text-xs font-semibold text-blue-600 hover:underline">
          &larr; Kembali ke List Produk
        </Link>
        <div className="p-6 rounded-2xl bg-white border border-slate-200 text-sm text-slate-600">
          Produk tidak ditemukan.
        </div>
      </div>
    );
  }

  const currentNama = nama !== null ? nama : existing.nama;
  const currentKategori = kategori !== null ? kategori : existing.kategori;
  const currentHarga = harga !== null ? harga : String(existing.harga);
  const currentStok = stok !== null ? stok : String(existing.stok);

  const handleValidateAndAsk = (e: React.FormEvent) => {
    e.preventDefault();
    setErrMsg(null);
    if (!currentNama.trim()) {
      setErrMsg('Nama produk wajib diisi.');
      return;
    }
    if (Number(currentHarga || 0) < 500) {
      setErrMsg('Harga produk minimal Rp 500.');
      return;
    }
    if (Number(currentStok || 0) < 0) {
      setErrMsg('Stok tidak boleh negatif.');
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmSave = async () => {
    const res = await runAction('updateProdukKantin', {
      produkId: existing.id,
      nama: currentNama.trim(),
      kategori: currentKategori,
      harga: Number(currentHarga),
      stok: Number(currentStok),
    });
    setConfirmOpen(false);
    if (!res.ok) {
      setErrMsg(res.error || 'Gagal menyimpan perubahan produk.');
      return;
    }
    router.push('/kantin/produk');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Edit Produk Kantin</h1>
          <p className="text-sm text-slate-500">
            Kode Produk: <span className="font-mono font-semibold">{existing.kode}</span>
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
        onSubmit={handleValidateAndAsk}
        className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            Nama Produk *
          </label>
          <input
            type="text"
            required
            value={currentNama}
            onChange={(e) => setNama(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Kategori</label>
            <select
              value={currentKategori}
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
              value={currentHarga ? formatRibuan(currentHarga) : ''}
              onChange={(e) => setHarga(parseRibuan(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Stok *</label>
            <input
              type="number"
              required
              min={0}
              value={currentStok}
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
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            Simpan Perubahan
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        title="Simpan Perubahan Produk?"
        message={`Simpan perubahan untuk produk "${currentNama}" dengan harga Rp ${formatRibuan(
          currentHarga || 0
        )} dan stok ${currentStok}?`}
        confirmLabel="Ya, Simpan"
        busy={busy}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmSave}
      />
    </div>
  );
}
