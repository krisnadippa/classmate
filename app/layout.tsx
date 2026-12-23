import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { PondokProvider } from "@/components/PondokProvider";
import { AdminShell } from "@/components/AdminShell";

export const metadata: Metadata = {
  title: "PondokDigital — Admin Panel & Sistem Terintegrasi Pesantren",
  description:
    "Sistem manajemen pondok pesantren terintegrasi: Kartu Barcode Santri, POS Kantin, Tagihan Syahriah, Kabar Santri, dan Jadwal Sambang.",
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
