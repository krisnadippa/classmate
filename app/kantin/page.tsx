'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  ScanBarcode,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Search,
  UserCheck,
  Camera,
} from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { BarcodeScannerModal, playScanBeep } from '@/components/BarcodeScannerModal';
import { formatRupiah } from '@/lib/format';
import { TransaksiKantin } from '@/lib/types';

export default function KantinPosPage() {
  const { db, loading, busy, runAction } = usePondok();
  const [searchProduk, setSearchProduk] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
    trx?: TransaksiKantin;
  } | null>(null);
  const [scanMode, setScanMode] = useState<'kartu' | 'produk' | null>(null);
  const [successTrx, setSuccessTrx] = useState<TransaksiKantin | null>(null);
  const barcodeRef = useRef<HTMLInputElement>(null);

  const matchedSantri = useMemo(() => {
    if (!db || !barcodeInput.trim()) return null;
    const q = barcodeInput.trim().toLowerCase();
    return db.santri.find(
      (s) => s.barcode.toLowerCase() === q || s.nis.toLowerCase() === q
    ) || null;
  }, [db, barcodeInput]);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat Kasir Kantin POS...</div>;
  }

  const filteredProducts = db.produkKantin.filter(
    (p) =>
      p.nama.toLowerCase().includes(searchProduk.toLowerCase()) ||
      p.kode.toLowerCase().includes(searchProduk.toLowerCase())
  );

  const cartItems = Object.entries(cart)
    .filter(([, qty]) => qty > 0)
    .map(([produkId, qty]) => {
      const produk = db.produkKantin.find((p) => p.id === produkId);
      return produk ? { produk, qty } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const totalBelanja = cartItems.reduce((acc, item) => acc + item.produk.harga * item.qty, 0);

  const addToCart = (produkId: string) => {
    const produk = db.produkKantin.find((p) => p.id === produkId);
    if (!produk) return;
    setCart((prev) => {
      const nextQty = (prev[produkId] || 0) + 1;
      if (nextQty > produk.stok) {
        setFeedback({ type: 'err', text: `Stok ${produk.nama} hanya tersisa ${produk.stok}.` });
        return prev;
      }
      return { ...prev, [produkId]: nextQty };
    });
  };

  const handleScannedCode = (rawCode: string, mode: 'kartu' | 'produk') => {
    const code = rawCode.trim();
    if (!code) return;
    const q = code.toLowerCase();

    if (mode === 'produk') {
      const matchedProduct = db.produkKantin.find(
        (p) => p.kode.toLowerCase() === q || p.nama.toLowerCase() === q
      );
      if (!matchedProduct) {
        setFeedback({
          type: 'err',
          text: `Produk dengan barcode "${code}" tidak ditemukan di daftar kantin.`,
        });
        return;
      }
      if (matchedProduct.stok <= 0) {
        setFeedback({ type: 'err', text: `Stok ${matchedProduct.nama} sedang habis.` });
        return;
      }
      addToCart(matchedProduct.id);
      setFeedback({
        type: 'ok',
        text: `Berhasil scan ${matchedProduct.nama} (${matchedProduct.kode}) ke keranjang.`,
      });
      return;
    }

    // mode === 'kartu'
    const foundSantri = db.santri.find(
      (s) => s.barcode.toLowerCase() === q || s.nis.toLowerCase() === q
    );
    if (foundSantri) {
      setBarcodeInput(foundSantri.barcode);
      setFeedback({
        type: 'ok',
        text: `Kartu santri terdeteksi: ${foundSantri.nama} (${foundSantri.barcode}).`,
      });
      return;
    }

    // Fallback: if scanned code is actually a product code, add it to cart
    const foundProduct = db.produkKantin.find((p) => p.kode.toLowerCase() === q);
    if (foundProduct) {
      if (foundProduct.stok <= 0) {
        setFeedback({ type: 'err', text: `Stok ${foundProduct.nama} sedang habis.` });
      } else {
        addToCart(foundProduct.id);
        setFeedback({
          type: 'ok',
          text: `Barcode produk terdeteksi: ${foundProduct.nama} ditambahkan ke keranjang.`,
        });
      }
      return;
    }

    setBarcodeInput(code);
    setFeedback({
      type: 'err',
      text: `Kartu dengan kode "${code}" tidak ditemukan.`,
    });
  };

  const updateQty = (produkId: string, delta: number) => {
    setCart((prev) => {
      const next = (prev[produkId] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[produkId];
        return copy;
      }
      return { ...prev, [produkId]: next };
    });
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!barcodeInput.trim()) {
      setFeedback({ type: 'err', text: 'Silakan scan atau masukkan barcode kartu santri.' });
      barcodeRef.current?.focus();
      return;
    }
    if (cartItems.length === 0) {
      setFeedback({ type: 'err', text: 'Pilih minimal 1 item belanja di sebelah kiri.' });
      return;
    }

    const res = await runAction<{ transaksi: TransaksiKantin }>('checkoutKantin', {
      barcode: barcodeInput.trim(),
      items: cartItems.map((c) => ({ produkId: c.produk.id, qty: c.qty })),
    });

    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Pembayaran gagal.' });
      return;
    }

    const trx = res.data?.transaksi;
    setFeedback({
      type: 'ok',
      text: `Pembayaran berhasil! Saldo ${trx?.santriNama} terpotong ${formatRupiah(
        trx?.total || 0
      )}.`,
      trx,
    });
    if (trx) {
      setSuccessTrx(trx);
    }
    setCart({});
  };

  // Compute today's spending for matched student
  const todayPrefix = new Date().toISOString().slice(0, 10);
  const spentToday = matchedSantri
    ? db.transaksiKantin
        .filter((t) => t.santriId === matchedSantri.id && t.createdAt.startsWith(todayPrefix))
        .reduce((acc, t) => acc + t.total, 0)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Kasir Kantin POS (Scan Barcode)</h1>
        <p className="text-sm text-slate-500">
          Pilih barang belanja lalu scan barcode kartu santri untuk memotong saldo secara otomatis
        </p>
      </div>

      {feedback && (
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3.5 rounded-xl text-xs font-medium ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            )}
            <span>{feedback.text}</span>
          </div>
          {feedback.trx && (
            <div className="font-mono text-[11px] bg-white px-2.5 py-1 rounded-lg border border-emerald-200">
              {feedback.trx.kodeTransaksi} · Sisa Saldo: {formatRupiah(feedback.trx.saldoSesudah)}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Product Grid */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">Menu & Barang Kantin</h2>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchProduk}
                  onChange={(e) => setSearchProduk(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && searchProduk.trim()) {
                      e.preventDefault();
                      const q = searchProduk.trim().toLowerCase();
                      const exact = db.produkKantin.find((p) => p.kode.toLowerCase() === q);
                      const target = exact || (filteredProducts.length === 1 ? filteredProducts[0] : null);
                      if (target && target.stok > 0) {
                        playScanBeep();
                        addToCart(target.id);
                        setSearchProduk('');
                        setFeedback({
                          type: 'ok',
                          text: `${target.nama} ditambahkan ke keranjang.`,
                        });
                      }
                    }
                  }}
                  placeholder="Cari / scan kode barang..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
              <button
                type="button"
                onClick={() => setScanMode('produk')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold hover:bg-emerald-100 transition-colors shrink-0"
                title="Scan barcode barang pakai kamera"
              >
                <Camera className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Scan Barang</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredProducts.map((p) => (
              <button
                key={p.id}
                type="button"
                disabled={p.stok <= 0}
                onClick={() => addToCart(p.id)}
                className="text-left p-4 rounded-xl border border-slate-200/90 hover:border-blue-400 hover:bg-blue-50/30 transition-all disabled:opacity-50 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {p.kategori} · Stok {p.stok}
                  </div>
                  <div className="text-sm font-bold text-slate-900 truncate mt-0.5">{p.nama}</div>
                  <div className="text-sm font-bold text-blue-600 mt-1">{formatRupiah(p.harga)}</div>
                </div>
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Plus className="w-4 h-4" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Scanner & Checkout */}
        <form onSubmit={handleCheckout} className="lg:col-span-5 space-y-4">
          {/* Barcode Scanner Box */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <ScanBarcode className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Scan Barcode Kartu Santri</h2>
                <p className="text-[11px] text-slate-400">
                  Arahkan scanner ke barcode kartu atau ketik kode/NIS
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <input
                ref={barcodeRef}
                type="text"
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (barcodeInput.trim()) {
                      playScanBeep();
                      handleScannedCode(barcodeInput, 'kartu');
                    }
                  }
                }}
                placeholder="Scan USB / ketik: PD-2026-0001"
                className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => setScanMode('kartu')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors shrink-0"
                title="Buka kamera untuk scan barcode kartu santri"
              >
                <Camera className="w-4 h-4" />
                <span>Scan Kamera</span>
              </button>
            </div>

            {/* Quick simulation chips */}
            <div className="flex flex-wrap gap-1.5">
              {db.santri.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setBarcodeInput(s.barcode)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                    matchedSantri?.id === s.id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {s.nama.split(' ')[0]} ({s.barcode})
                </button>
              ))}
            </div>

            {/* Matched Student Card Info */}
            {matchedSantri ? (
              <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                    <UserCheck className="w-4 h-4" />
                    <span>{matchedSantri.nama}</span>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-700">
                    {matchedSantri.kamar}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-emerald-700">Saldo Kartu:</span>
                  <span className="font-bold text-emerald-800">
                    {formatRupiah(matchedSantri.saldo)}
                  </span>
                </div>
                <div className="flex justify-between text-[11px] text-emerald-700">
                  <span>Terpakai hari ini / Limit:</span>
                  <span>
                    {formatRupiah(spentToday)} / {formatRupiah(matchedSantri.limitHarian)}
                  </span>
                </div>
              </div>
            ) : (
              barcodeInput.trim() !== '' && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  Kartu dengan kode &ldquo;{barcodeInput}&rdquo; tidak ditemukan.
                </div>
              )
            )}
          </div>

          {/* Cart Summary */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-blue-600" />
                Keranjang Belanja
              </h2>
              {cartItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCart({})}
                  className="text-[11px] font-semibold text-rose-600 hover:underline"
                >
                  Kosongkan
                </button>
              )}
            </div>

            {cartItems.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                Belum ada item dipilih. Klik produk di sebelah kiri.
              </p>
            ) : (
              <div className="space-y-2.5">
                {cartItems.map(({ produk, qty }) => (
                  <div
                    key={produk.id}
                    className="flex items-center justify-between gap-2 text-xs pb-2 border-b border-slate-100"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800 truncate">{produk.nama}</div>
                      <div className="text-[11px] text-slate-400">
                        {formatRupiah(produk.harga)} × {qty}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQty(produk.id, -1)}
                        className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-5 text-center font-bold">{qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(produk.id, 1)}
                        className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateQty(produk.id, -qty)}
                        className="w-6 h-6 rounded-md text-rose-500 hover:bg-rose-50 flex items-center justify-center"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 space-y-1.5">
              <div className="flex justify-between text-sm font-bold text-slate-900">
                <span>Total Bayar</span>
                <span className="text-lg text-blue-600">{formatRupiah(totalBelanja)}</span>
              </div>
              {matchedSantri && totalBelanja > 0 && (
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Estimasi Sisa Saldo</span>
                  <span
                    className={`font-semibold ${
                      matchedSantri.saldo - totalBelanja < 0 ? 'text-rose-600' : 'text-emerald-600'
                    }`}
                  >
                    {formatRupiah(matchedSantri.saldo - totalBelanja)}
                  </span>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={busy || cartItems.length === 0 || !matchedSantri}
              className="w-full py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {busy ? 'Memproses...' : 'Bayar & Potong Saldo Kartu'}
            </button>
          </div>
        </form>
      </div>

      <BarcodeScannerModal
        open={scanMode !== null}
        title={
          scanMode === 'produk'
            ? 'Scan Barcode Produk Kantin'
            : 'Scan Barcode Kartu Santri'
        }
        subtitle={
          scanMode === 'produk'
            ? 'Arahkan barcode produk (mis. PRD-001) ke kotak kamera'
            : 'Arahkan barcode kartu santri (Code 128) ke kotak kamera'
        }
        onClose={() => setScanMode(null)}
        onScan={(code) => {
          if (scanMode) {
            handleScannedCode(code, scanMode);
          }
        }}
      />

      {/* Modal Popup Transaksi Berhasil */}
      {successTrx && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 px-6 py-6 text-white text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-white/20 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-lg font-bold">Transaksi Berhasil!</h3>
              <p className="text-xs text-emerald-100 font-mono">{successTrx.kodeTransaksi}</p>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Santri</span>
                  <span className="font-bold text-slate-900">{successTrx.santriNama}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Kartu Barcode</span>
                  <span className="font-mono font-semibold text-blue-600">
                    {successTrx.santriBarcode}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase text-slate-400">Detail Item</div>
                {successTrx.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-slate-700">
                    <span>
                      {item.nama} × {item.qty}
                    </span>
                    <span className="font-semibold">
                      {formatRupiah(item.harga * item.qty)}
                    </span>
                  </div>
                ))}
                <div className="pt-2 border-t border-slate-100 flex justify-between text-sm font-bold text-slate-900">
                  <span>Total Bayar</span>
                  <span className="text-rose-600">-{formatRupiah(successTrx.total)}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-semibold uppercase text-emerald-700">
                    Saldo Sebelum → Sisa Saldo
                  </div>
                  <div className="text-xs text-emerald-800 mt-0.5">
                    {formatRupiah(successTrx.saldoSebelum)} →{' '}
                    <span className="font-bold text-sm">
                      {formatRupiah(successTrx.saldoSesudah)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSuccessTrx(null);
                  setBarcodeInput('');
                  setTimeout(() => barcodeRef.current?.focus(), 50);
                }}
                className="w-full py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
              >
                Tutup &amp; Transaksi Baru
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
