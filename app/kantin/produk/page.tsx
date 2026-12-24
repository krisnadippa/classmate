'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plus, Package, Pencil, Trash2, CheckCircle2, AlertCircle, Search } from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { formatRupiah } from '@/lib/format';
import { ProdukKantin } from '@/lib/types';

export default function ProdukKantinPage() {
  const { db, loading, busy, runAction } = usePondok();
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ProdukKantin | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat produk kantin...</div>;
  }

  const filtered = db.produkKantin.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.nama.toLowerCase().includes(q) ||
      p.kode.toLowerCase().includes(q) ||
      p.kategori.toLowerCase().includes(q)
    );
  });

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setFeedback(null);
    const res = await runAction('deleteProdukKantin', { produkId: deleteTarget.id });
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Gagal menghapus produk.' });
    } else {
      setFeedback({ type: 'ok', text: `Produk "${deleteTarget.nama}" berhasil dihapus.` });
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">List Produk &amp; Stok Kantin</h1>
          <p className="text-sm text-slate-500">
            Kelola daftar barang kantin yang otomatis berkurang stoknya saat dibeli santri
          </p>
        </div>
        <Link
          href="/kantin/produk/tambah"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Tambah Produk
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

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">
              Daftar Produk ({filtered.length})
            </h2>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, kode, kategori..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Mobile Card List */}
        <div className="md:hidden space-y-3">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-mono font-semibold text-slate-500">
                    {p.kode} · {p.kategori}
                  </div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">{p.nama}</div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 shrink-0">
                  Stok {p.stok}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                <div className="text-sm font-bold text-blue-600">{formatRupiah(p.harga)}</div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/kantin/produk/${p.id}/edit`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-semibold"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(p)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 text-xs font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase text-[11px]">
                <th className="py-2.5 font-semibold">Kode</th>
                <th className="py-2.5 font-semibold">Nama Produk</th>
                <th className="py-2.5 font-semibold">Kategori</th>
                <th className="py-2.5 font-semibold">Harga</th>
                <th className="py-2.5 font-semibold">Sisa Stok</th>
                <th className="py-2.5 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="py-3 font-mono font-semibold text-slate-600">{p.kode}</td>
                  <td className="py-3 font-semibold text-slate-900">{p.nama}</td>
                  <td className="py-3 text-slate-500">{p.kategori}</td>
                  <td className="py-3 font-bold text-blue-600">{formatRupiah(p.harga)}</td>
                  <td className="py-3 font-semibold text-slate-700">{p.stok}</td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/kantin/produk/${p.id}/edit`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-600 font-semibold hover:bg-rose-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        variant="danger"
        title="Hapus Produk Kantin?"
        message={`Apakah Anda yakin ingin menghapus produk "${deleteTarget?.nama}" (${deleteTarget?.kode})? Data yang dihapus tidak dapat dikembalikan.`}
        confirmLabel="Ya, Hapus Produk"
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
