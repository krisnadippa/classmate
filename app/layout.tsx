import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { PondokProvider } from "@/components/PondokProvider";
import { AdminShell } from "@/components/AdminShell";

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "PondokDigital — Sistem Manajemen Pondok Pesantren Terintegrasi",
    template: "%s | PondokDigital",
  },
  description:
    "Sistem manajemen pondok pesantren terintegrasi: Kartu Barcode Santri, POS Kantin Cashless, Tagihan Syahriah Otomatis, Absensi, Jadwal Sambang, Report Keuangan, dan Portal Wali.",
  openGraph: {
    title: "PondokDigital — Sistem Manajemen Pondok Pesantren",
    description:
      "Kelola data santri, kartu barcode, kantin POS, tagihan syahriah, absensi, jadwal sambang, dan laporan orang tua dalam satu platform.",
    siteName: "PondokDigital",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PondokDigital — Sistem Manajemen Pondok Pesantren",
    description:
      "Kartu Barcode Santri, POS Kantin Cashless, Tagihan Syahriah Otomatis, Absensi, Jadwal Sambang, dan Portal Wali.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full bg-[#F8FAFC] text-slate-900 font-sans">
        <PondokProvider>
          <Suspense fallback={null}>
            <AdminShell>{children}</AdminShell>
          </Suspense>
        </PondokProvider>
      </body>
    </html>
  );
}
