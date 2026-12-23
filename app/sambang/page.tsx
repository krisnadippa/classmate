'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  Inbox,
  Users,
} from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { formatDateID } from '@/lib/format';

const BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const HARI_SHORT = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function toYmd(year: number, monthIndex: number, day: number) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function KalenderSambangPage() {
  const { db, loading } = usePondok();

  // Default to December 2026 (where seed sessions live) or current month
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11); // 0-indexed: 11 = Desember
  const [selectedDate, setSelectedDate] = useState('2026-12-26');

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    // Monday-first offset (0 = Mon ... 6 = Sun)
    const startOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: { dateStr: string | null; day: number | null }[] = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({ dateStr: null, day: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ dateStr: toYmd(viewYear, viewMonth, d), day: d });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ dateStr: null, day: null });
    }
    return cells;
  }, [viewYear, viewMonth]);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat kalender sambang...</div>;
  }

  const pendingCount = db.bookingSambang.filter((b) => b.status === 'Menunggu').length;

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDate(toYmd(now.getFullYear(), now.getMonth(), now.getDate()));
  };

  const selectedSessions = db.sesiSambang.filter((s) => s.tanggal === selectedDate);
  const selectedBookings = db.bookingSambang.filter((b) => b.tanggal === selectedDate);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kalender Jadwal Sambang</h1>
          <p className="text-sm text-slate-500">
            Tampilan kalender bulanan sesi kunjungan wali santri beserta kuota &amp; daftar tamu
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/sambang/permintaan"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
          >
            <Inbox className="w-4 h-4 text-amber-600" />
            Permintaan Wali
            {pendingCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold">
                {pendingCount}
              </span>
            )}
          </Link>
          <Link
            href="/sambang/buat"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
          >
            <CalendarPlus className="w-4 h-4" />
            Buat Sesi Sambang
          </Link>
        </div>
      </div>

      {/* Calendar + Day Detail */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Google Calendar-style Grid */}
        <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          {/* Calendar Toolbar */}
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goToday}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Hari Ini
              </button>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={prevMonth}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                  aria-label="Bulan sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={nextMonth}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                  aria-label="Bulan berikutnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <h2 className="text-base font-bold text-slate-900 ml-1">
                {BULAN_ID[viewMonth]} {viewYear}
              </h2>
            </div>

            <div className="hidden sm:flex items-center gap-3 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                Sesi Tersedia
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                Ada Request Wali
              </span>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/70">
            {HARI_SHORT.map((h) => (
              <div
                key={h}
                className="py-2.5 text-center text-[11px] font-bold uppercase tracking-wider text-slate-400"
              >
                {h}
              </div>
            ))}
          </div>

          {/* Day Cells */}
          <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
            {calendarCells.map((cell, idx) => {
              if (!cell.dateStr || cell.day === null) {
                return <div key={`empty-${idx}`} className="min-h-[96px] bg-slate-50/40" />;
              }

              const daySessions = db.sesiSambang.filter((s) => s.tanggal === cell.dateStr);
              const dayBookings = db.bookingSambang.filter((b) => b.tanggal === cell.dateStr);
              const dayPending = dayBookings.filter((b) => b.status === 'Menunggu').length;
              const isSelected = selectedDate === cell.dateStr;

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateStr!)}
                  className={`min-h-[96px] p-2 text-left flex flex-col gap-1 transition-colors ${
                    isSelected
                      ? 'bg-blue-50/70 ring-2 ring-inset ring-blue-500'
                      : 'hover:bg-slate-50/80'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${
                        isSelected
                          ? 'bg-blue-600 text-white'
                          : daySessions.length > 0
                          ? 'text-slate-900'
                          : 'text-slate-400'
                      }`}
                    >
                      {cell.day}
                    </span>
                    {dayPending > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[9px] font-bold">
                        {dayPending} req
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 w-full mt-0.5">
                    {daySessions.slice(0, 2).map((s) => {
                      const penuh = s.terisi >= s.kuotaMaks;
                      return (
                        <div
                          key={s.id}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold truncate ${
                            penuh
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {s.jam.split(' ')[0]} · {s.terisi}/{s.kuotaMaks}
                        </div>
                      );
                    })}
                    {daySessions.length > 2 && (
                      <div className="text-[10px] font-semibold text-slate-400 pl-1">
                        +{daySessions.length - 2} sesi lagi
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Detail Panel */}
        <div className="xl:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Detail Tanggal
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  {formatDateID(selectedDate)}
                </h3>
              </div>
              <Link
                href={`/sambang/buat?tanggal=${selectedDate}`}
                className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 text-xs font-semibold hover:bg-blue-100"
              >
                + Sesi
              </Link>
            </div>

            {selectedSessions.length === 0 ? (
              <div className="py-6 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-400">
                Tidak ada sesi sambang pada tanggal ini.
              </div>
            ) : (
              <div className="space-y-2.5">
                {selectedSessions.map((sesi) => {
                  const penuh = sesi.terisi >= sesi.kuotaMaks;
                  return (
                    <div
                      key={sesi.id}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                          <Clock className="w-3.5 h-3.5 text-blue-600" />
                          {sesi.jam}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            penuh
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {penuh ? 'PENUH' : 'TERSEDIA'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        Kuota terisi: <strong>{sesi.terisi}</strong> / {sesi.kuotaMaks} wali
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="text-xs font-bold text-slate-800">
                Kunjungan Terdaftar ({selectedBookings.length})
              </div>
              {selectedBookings.length === 0 ? (
                <p className="text-xs text-slate-400">Belum ada booking di tanggal ini.</p>
              ) : (
                <div className="space-y-2">
                  {selectedBookings.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 truncate">
                          {b.santriNama}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {b.namaWali} · {b.jam} ({b.jumlahTamu} tamu)
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          b.status === 'Menunggu'
                            ? 'bg-amber-100 text-amber-700'
                            : b.status === 'Terjadwal'
                            ? 'bg-blue-100 text-blue-700'
                            : b.status === 'Check-In'
                            ? 'bg-indigo-100 text-indigo-700'
                            : b.status === 'Selesai'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
