'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Download, Printer, Upload, ScanBarcode, CheckCircle2 } from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { SantriCard } from '@/components/SantriCard';
import { encodeCode128B } from '@/lib/barcode';
import { formatRupiah } from '@/lib/format';

export default function KartuSantriPage() {
  const { db, loading, runAction } = usePondok();
  const [selectedId, setSelectedId] = useState<string>('');
  const [showSaldo, setShowSaldo] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat template kartu santri...</div>;
  }

  const activeSantri = db.santri.find((s) => s.id === selectedId) || db.santri[0];

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeSantri) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      const res = await runAction('updateSantriPhoto', {
        santriId: activeSantri.id,
        fotoUrl: dataUrl,
      });
      if (res.ok) {
        setMsg(`Foto ${activeSantri.nama} berhasil diperbarui di kartu.`);
      }
    };
    reader.readAsDataURL(file);
  };

  // Export clean high-res PNG card using Canvas API (including real Code128-B barcode!)
  const handleDownloadPng = async () => {
    if (!activeSantri) return;
    const width = 780;
    const height = 490;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Card background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // Header gradient
    const grad = ctx.createLinearGradient(0, 0, width, 0);
    grad.addColorStop(0, '#1d4ed8');
    grad.addColorStop(1, '#4f46e5');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, 108);

    ctx.fillStyle = '#dbeafe';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('KARTU SANTRI DIGITAL', 36, 44);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(db.settings.namaPondok, 36, 78);

    // Photo box
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(36, 134, 156, 192);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 134, 156, 192);

    if (activeSantri.fotoUrl) {
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 36, 134, 156, 192);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = activeSantri.fotoUrl;
      });
    } else {
      const initials = activeSantri.nama
        .split(' ')
        .slice(0, 2)
        .map((n) => n[0])
        .join('')
        .toUpperCase();
      ctx.fillStyle = '#2563eb';
      ctx.font = 'bold 42px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(initials, 114, 242);
      ctx.textAlign = 'left';
    }

    // Student details
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('NAMA SANTRI', 220, 160);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(activeSantri.nama, 220, 198);

    ctx.fillStyle = '#64748b';
    ctx.font = '16px sans-serif';
    ctx.fillText(`NIS: ${activeSantri.nis}   |   Kelas: ${activeSantri.kelas}`, 220, 238);
    ctx.fillText(`${activeSantri.asrama} · ${activeSantri.kamar}`, 220, 270);
    ctx.fillText(`Wali: ${activeSantri.namaWali}`, 220, 302);

    // Barcode area
    ctx.strokeStyle = '#e2e8f0';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(36, 346);
    ctx.lineTo(width - 36, 346);
    ctx.stroke();
    ctx.setLineDash([]);

    const { totalWidth, bars } = encodeCode128B(activeSantri.barcode);
    const barcodeTargetW = width - 120;
    const scale = barcodeTargetW / totalWidth;
    const startX = 60;
    const barY = 364;
    const barH = 74;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(startX - 10, barY - 6, barcodeTargetW + 20, barH + 40);

    ctx.fillStyle = '#0f172a';
    for (const bar of bars) {
      ctx.fillRect(startX + bar.x * scale, barY, bar.width * scale, barH);
    }

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(activeSantri.barcode, width / 2, barY + barH + 26);
    ctx.textAlign = 'left';

    const link = document.createElement('a');
    link.download = `kartu-santri-${activeSantri.nis}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Template Kartu Barcode Santri</h1>
          <p className="text-sm text-slate-500">
            Kartu resmi berisi foto, identitas, dan barcode Code-128 yang siap di-scan di Kantin POS
          </p>
        </div>
        <Link
          href="/kantin"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
        >
          <ScanBarcode className="w-4 h-4" />
          Uji Scan di Kasir Kantin
        </Link>
      </div>

      {msg && (
        <div className="no-print flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Card Preview */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col items-center">
          <div className="no-print w-full flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">Preview Template Kartu</h2>
              <p className="text-xs text-slate-400">
                Barcode: <span className="font-mono font-semibold text-blue-600">{activeSantri?.barcode}</span>
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={showSaldo}
                onChange={(e) => setShowSaldo(e.target.checked)}
                className="rounded border-slate-300 text-blue-600"
              />
              Tampilkan saldo di preview
            </label>
          </div>

          {activeSantri && (
            <SantriCard
              santri={activeSantri}
              namaPondok={db.settings.namaPondok}
              alamatPondok={db.settings.alamatPondok}
              showSaldo={showSaldo}
            />
          )}

          <div className="no-print mt-6 flex flex-wrap gap-3 justify-center">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
            >
              <Download className="w-4 h-4" />
              Download Gambar Kartu (PNG)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
            >
              <Printer className="w-4 h-4" />
              Cetak Kartu
            </button>
          </div>
        </div>

        {/* Right: Controls & Student Selector */}
        <div className="no-print lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900">Pilih Santri & Foto</h2>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Santri
              </label>
              <select
                value={activeSantri?.id || ''}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {db.santri.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nama} ({s.barcode}) — Saldo {formatRupiah(s.saldo)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Upload Foto Santri (Opsional)
              </label>
              <label className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 cursor-pointer text-xs font-semibold text-slate-600">
                <Upload className="w-4 h-4 text-blue-600" />
                <span>Pilih File Foto (JPG/PNG)</span>
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div className="bg-blue-50/70 border border-blue-100 rounded-2xl p-5 text-xs text-blue-900 space-y-1.5">
            <div className="font-bold">Cara Kerja Barcode Kartu:</div>
            <p className="text-blue-800/80 leading-relaxed">
              Setiap santri otomatis memiliki kode unik (mis. <code className="font-mono font-bold">{activeSantri?.barcode}</code>) yang di-encode ke standar <strong>Code-128B</strong>. Anda dapat mendownload gambar PNG kartu ini, mencetaknya, lalu men-scan barcodenya di halaman <strong>Kasir Scan Barcode</strong> untuk langsung memotong saldo santri.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
