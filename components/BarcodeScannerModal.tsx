'use client';

import React, { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader, IScannerControls } from '@zxing/browser';
import { BarcodeFormat, DecodeHintType } from '@zxing/library';
import { Camera, RefreshCw, X, AlertCircle, ScanBarcode } from 'lucide-react';

interface BarcodeScannerModalProps {
  open: boolean;
  title?: string;
  subtitle?: string;
  onClose: () => void;
  onScan: (code: string) => void;
}

export function playScanBeep() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046.5, ctx.currentTime); // C6 beep
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  } catch {
    // Ignore audio errors if blocked by browser policy
  }
}

export function BarcodeScannerModal({
  open,
  title = 'Scan Barcode dengan Kamera',
  subtitle = 'Arahkan barcode kartu santri atau produk ke dalam kotak kamera',
  onClose,
  onScan,
}: BarcodeScannerModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const scannedOnceRef = useRef(false);

  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('__rear__');
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    if (!open) return;
    scannedOnceRef.current = false;
    let active = true;

    async function initDevices() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setError('Browser ini tidak mendukung akses kamera (pastikan memakai HTTPS).');
          setStarting(false);
          return;
        }
        const videoInputs = await BrowserMultiFormatReader.listVideoInputDevices();
        if (!active) return;
        setDevices(videoInputs);
      } catch {
        // Ignore device enumeration errors; constraints mode will still try rear camera
      }
    }

    initDevices();

    return () => {
      active = false;
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
  }, [open]);

  useEffect(() => {
    if (!open || !videoRef.current) return;
    let active = true;
    scannedOnceRef.current = false;

    const hints = new Map();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [
      BarcodeFormat.CODE_128,
      BarcodeFormat.EAN_13,
      BarcodeFormat.EAN_8,
      BarcodeFormat.UPC_A,
      BarcodeFormat.UPC_E,
      BarcodeFormat.CODE_39,
      BarcodeFormat.QR_CODE,
    ]);

    const reader = new BrowserMultiFormatReader(hints, {
      delayBetweenScanAttempts: 150,
    });

    setStarting(true);
    setError(null);

    const onDecode = (result: { getText: () => string } | undefined) => {
      if (!active || scannedOnceRef.current) return;
      if (result) {
        const text = result.getText().trim();
        if (text) {
          scannedOnceRef.current = true;
          playScanBeep();
          controlsRef.current?.stop();
          controlsRef.current = null;
          setSelectedDeviceId('__rear__');
          onScan(text);
          onClose();
        }
      }
    };

    const startPromise =
      selectedDeviceId === '__rear__'
        ? reader.decodeFromConstraints(
            {
              video: {
                facingMode: { ideal: 'environment' },
                width: { ideal: 1280 },
                height: { ideal: 720 },
              },
            },
            videoRef.current,
            onDecode
          )
        : reader.decodeFromVideoDevice(selectedDeviceId, videoRef.current, onDecode);

    startPromise
      .then((controls) => {
        if (!active) {
          controls.stop();
          return;
        }
        controlsRef.current = controls;
        setStarting(false);
        // Refresh device list now that camera permission is granted
        BrowserMultiFormatReader.listVideoInputDevices()
          .then((list) => {
            if (active && list.length > 0) setDevices(list);
          })
          .catch(() => {});
      })
      .catch((err) => {
        if (!active) return;
        const msg = err instanceof Error ? err.message : '';
        if (/Permission|NotAllowed/i.test(msg)) {
          setError('Izin kamera ditolak. Mohon izinkan akses kamera di browser HP Anda.');
        } else {
          setError('Tidak dapat memulai kamera belakang. Pastikan memakai HTTPS & izin kamera aktif.');
        }
        setStarting(false);
      });

    return () => {
      active = false;
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
  }, [open, selectedDeviceId, onClose, onScan]);

  if (!open) return null;

  const switchCamera = () => {
    if (devices.length < 2) return;
    if (selectedDeviceId === '__rear__') {
      const nonBack = devices.find((d) => !/back|rear|environment|belakang/i.test(d.label));
      setSelectedDeviceId(nonBack?.deviceId || devices[0].deviceId);
      return;
    }
    const idx = devices.findIndex((d) => d.deviceId === selectedDeviceId);
    const next = devices[(idx + 1) % devices.length];
    setSelectedDeviceId(next.deviceId);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Camera className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900 truncate">{title}</h3>
              <p className="text-[11px] text-slate-400 truncate">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Tutup scanner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Camera viewport */}
        <div className="p-5 space-y-4">
          <div className="relative aspect-[4/3] bg-slate-950 rounded-xl overflow-hidden flex items-center justify-center">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              muted
              playsInline
              autoPlay
            />

            {/* Viewfinder frame */}
            {!error && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="w-4/5 h-2/5 border-2 border-blue-400/90 rounded-xl relative shadow-[0_0_0_9999px_rgba(15,23,42,0.38)]">
                  <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 h-0.5 bg-rose-500/90 animate-pulse" />
                </div>
              </div>
            )}

            {starting && !error && (
              <div className="absolute inset-0 bg-slate-950/70 flex flex-col items-center justify-center gap-2 text-white text-xs">
                <ScanBarcode className="w-6 h-6 animate-pulse text-blue-400" />
                <span>Menyalakan kamera...</span>
              </div>
            )}

            {error && (
              <div className="absolute inset-0 bg-slate-950/90 p-5 flex flex-col items-center justify-center text-center gap-2">
                <AlertCircle className="w-7 h-7 text-rose-400" />
                <p className="text-xs text-rose-200 leading-relaxed">{error}</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            {devices.length > 1 ? (
              <button
                type="button"
                onClick={switchCamera}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Ganti Kamera
              </button>
            ) : (
              <span className="text-[11px] text-slate-400">
                Mendukung Code 128, EAN, &amp; QR
              </span>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
