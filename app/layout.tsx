// app/layout.tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// ✅ sesuaikan path ini jika berbeda di proyekmu
import BottomNav from "./wali/_components/BottomNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Dompet Santri",
  description: "Aplikasi Wali Santri",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className={`${geistSans.variable} ${geistMono.variable} min-h-dvh antialiased`}>
        {/* Konten semua page — diberi padding bawah agar tidak ketutup BottomNav */}
        <div className="mx-auto max-w-[430px] px-1 pb-[96px]">
          {/* Safe area top untuk notch */}
          <div className="pt-[env(safe-area-inset-top)]" />
          {children}
        </div>

        {/* BottomNav GLOBAL: fixed, independen dari scroll, tampil di SEMUA halaman */}
        <div className="fixed inset-x-0 bottom-0 z-50">
          <div className="mx-auto max-w-[430px] px-3">
            <div className="rounded-t-2xl border border-emerald-900/10 bg-white/95 shadow-lg ring-1 ring-black/5 backdrop-blur supports-[backdrop-filter]:bg-white/75">
              <BottomNav />
              {/* Safe area iOS */}
              <div className="h-[env(safe-area-inset-bottom)]" />
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
