'use client';

import React from 'react';
import { Building2, User } from 'lucide-react';
import { Santri } from '@/lib/types';
import { BarcodeSvg } from './BarcodeSvg';

export function SantriCard({
  santri,
  namaPondok,
  alamatPondok,
}: {
  santri: Santri;
  namaPondok: string;
  alamatPondok: string;
}) {
  const initials = santri.nama
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <div className="print-exact w-[340px] h-[214px] rounded-xl overflow-hidden bg-white border border-slate-300 shadow-sm select-none flex flex-col print:w-[85.6mm] print:h-[53.98mm] print:rounded-lg print:shadow-none">
      {/* Solid Institutional Header */}
      <div className="shrink-0">
        <div className="print-exact bg-slate-900 px-3.5 py-2 text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="print-exact w-6 h-6 rounded-md bg-blue-600 flex items-center justify-center shrink-0">
              <Building2 className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-[8px] font-bold uppercase tracking-widest text-slate-300 leading-none">
                KARTU IDENTITAS SANTRI
              </div>
              <div className="text-[11px] font-bold text-white truncate leading-tight mt-0.5">
                {namaPondok}
              </div>
            </div>
          </div>
          <span className="print-exact text-[8px] font-bold px-2 py-0.5 rounded bg-emerald-600 text-white shrink-0">
            {santri.status.toUpperCase()}
          </span>
        </div>
        <div className="print-exact h-[3px] bg-blue-600" />
      </div>

      {/* Crisp White Body */}
      <div className="flex-1 px-3.5 py-2 flex gap-3 items-center bg-white min-h-0 overflow-hidden">
        {/* Photo */}
        <div className="w-[54px] h-[68px] rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
          {santri.fotoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={santri.fotoUrl}
              alt={santri.nama}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-slate-400">
              <User className="w-5 h-5 text-slate-400" />
              <span className="text-[8px] font-bold text-slate-500 mt-0.5">{initials}</span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1 space-y-1">
          <div>
            <div className="text-[8px] font-semibold uppercase tracking-wider text-slate-400 leading-none">
              Nama Lengkap
            </div>
            <div className="text-[13px] font-bold text-slate-900 truncate leading-tight mt-0.5">
              {santri.nama}
            </div>
          </div>

          <div className="flex items-center gap-4 text-[10px] pt-1 border-t border-slate-100">
            <div>
              <span className="text-slate-400">NIS: </span>
              <span className="font-mono font-bold text-slate-800">{santri.nis}</span>
            </div>
            <div>
              <span className="text-slate-400">Kelas: </span>
              <span className="font-bold text-slate-800">{santri.kelas}</span>
            </div>
          </div>

          <div className="text-[9.5px] font-medium text-slate-500 truncate leading-tight">
            {santri.asrama} · {santri.kamar}
          </div>
        </div>
      </div>

      {/* Barcode Footer */}
      <div className="shrink-0 print-exact px-3.5 pb-2 pt-1.5 border-t border-slate-200 bg-slate-50">
        <div className="px-2.5 py-1 rounded-md border border-slate-200 bg-white">
          <BarcodeSvg value={santri.barcode} height={26} compact />
        </div>
        <div className="mt-1 flex items-center justify-between text-[8px] text-slate-500 leading-none">
          <span className="truncate max-w-[205px]">{alamatPondok}</span>
          <span className="font-bold text-slate-700 shrink-0">Kartu Resmi Santri</span>
        </div>
      </div>
    </div>
  );
}
