'use client';

import React from 'react';
import { Building2, User } from 'lucide-react';
import { Santri } from '@/lib/types';
import { BarcodeSvg } from './BarcodeSvg';
import { formatRupiah } from '@/lib/format';

export function SantriCard({
  santri,
  namaPondok,
  alamatPondok,
  showSaldo = false,
}: {
  santri: Santri;
  namaPondok: string;
  alamatPondok: string;
  showSaldo?: boolean;
}) {
  const initials = santri.nama
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <div className="w-full max-w-[390px] rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-md select-none">
      {/* Top Header */}
      <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 px-5 py-3.5 text-white flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-white/15 backdrop-blur flex items-center justify-center shrink-0">
            <Building2 className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-blue-100">
              KARTU SANTRI DIGITAL
            </div>
            <div className="text-xs font-semibold truncate">{namaPondok}</div>
          </div>
        </div>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20 text-white shrink-0">
          {santri.status.toUpperCase()}
        </span>
      </div>

      {/* Body */}
      <div className="p-5 flex gap-4 items-center bg-gradient-to-b from-slate-50/70 to-white">
        {/* Photo */}
        <div className="w-20 h-24 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
          {santri.fotoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={santri.fotoUrl}
              alt={santri.nama}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-slate-400">
              <User className="w-7 h-7 mb-0.5 text-blue-500/70" />
              <span className="text-[10px] font-bold text-slate-500">{initials}</span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Nama Santri
            </div>
            <div className="text-base font-bold text-slate-900 truncate">{santri.nama}</div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <div className="text-[10px] text-slate-400">NIS</div>
              <div className="font-mono font-semibold text-slate-700">{santri.nis}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">Kelas</div>
              <div className="font-semibold text-slate-700">{santri.kelas}</div>
            </div>
          </div>

          <div className="text-[11px] text-slate-500 truncate">
            {santri.asrama} · {santri.kamar}
          </div>

          {showSaldo && (
            <div className="pt-1 flex items-center justify-between text-xs border-t border-slate-100">
              <span className="text-slate-400">Saldo Aktif:</span>
              <span className="font-bold text-emerald-600">{formatRupiah(santri.saldo)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Barcode Footer */}
      <div className="px-5 pb-4 pt-2 border-t border-dashed border-slate-200 bg-white">
        <div className="px-3 py-2 rounded-xl border border-slate-200 bg-white">
          <BarcodeSvg value={santri.barcode} height={42} />
        </div>
        <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
          <span className="truncate max-w-[230px]">{alamatPondok}</span>
          <span className="font-semibold text-blue-600 shrink-0">Scan di Kantin</span>
        </div>
      </div>
    </div>
  );
}
