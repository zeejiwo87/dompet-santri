"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

// ===== Types =====

type ActionKey = "deposit" | "riwayat" | "pengeluaran" | "pengumuman" | "spp" | "pesan";

type Action = {
  key: ActionKey;
  label: string;
  href: string;
};

type Banner = {
  id: number;
  title: string;
  sub: string;
  color: string; // tailwind gradient class e.g. from-emerald-700 to-emerald-900
};

// ===== Component =====
export default function WaliClient() {
  const [hidden, setHidden] = useState<boolean>(false);
  const [bannerIndex, setBannerIndex] = useState<number>(0);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const actions: Action[] = useMemo(
    () => [
      { key: "deposit", label: "Deposit", href: "/wali/deposit" },
      { key: "riwayat", label: "Riwayat", href: "/wali/riwayat" },
      { key: "pengeluaran", label: "Pengeluaran", href: "/wali/pengeluaran" },
      { key: "pengumuman", label: "Pengumuman", href: "/wali/pengumuman" },
      { key: "spp", label: "SPP", href: "/wali/spp" },
      { key: "pesan", label: "Pesan", href: "/wali/pesan" },
    ],
    []
  );

  const banners: Banner[] = useMemo(
    () => [
      { id: 1, title: "Top Up via QRIS", sub: "Mudah & cepat", color: "from-emerald-700 to-emerald-900" },
      { id: 2, title: "Pantau Belanja", sub: "Kontrol harian anak", color: "from-emerald-800 to-emerald-950" },
      { id: 3, title: "Cicilan SPP", sub: "Opsional & transparan", color: "from-emerald-900 to-black" },
    ],
    []
  );

  useEffect(() => {
  const current = scrollerRef.current;
  if (!current) return;

  const handler: EventListener = () => {
    const i = Math.round(current.scrollLeft / current.clientWidth);
    setBannerIndex(i);
  };

  current.addEventListener("scroll", handler, { passive: true });
  return () => {
    current.removeEventListener("scroll", handler);
  };
}, []);

  return (
    <main className="min-h-dvh w-full bg-gradient-to-b from-emerald-50 to-white">
      {/* Frame */}
      <div className="mx-auto max-w-[430px] px-3">
        <div className="pt-[env(safe-area-inset-top)]" />

        {/* ===== Top App Bar (clean, premium) ===== */}
        <header className="px-1 pt-3 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/80 border border-emerald-200 text-emerald-800 shadow-sm hover:bg-white"
              aria-label="Kembali"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </Link>
            <div className="min-w-0">
              <p className="text-[11px] text-emerald-800/70">Pondok Pesantren</p>
              <h1 className="text-base font-bold text-emerald-950 truncate">Al-Mashduqiah</h1>
            </div>
          </div>

          <Link
            href="/wali/notifikasi"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/80 border border-emerald-200 text-emerald-800 shadow-sm"
            aria-label="Notifikasi"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 01-3.46 0" />
            </svg>
          </Link>
        </header>

        {/* ===== Balance Card (Dark-Green premium gradient, no corner box) ===== */}
        <section className="px-1">
          <div className="relative overflow-hidden rounded-3xl border border-emerald-300/40 bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-400 p-4 shadow-2xl text-white">
            {/* layered gradient glow */}
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute -top-20 -right-14 h-56 w-56 rounded-full bg-emerald-500/20 blur-3xl" />
              <div className="absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
            </div>

            <div className="flex items-start justify-between relative">
              <div>
                <p className="text-[12px]/4 text-white/85">Saldo Dompet</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold tracking-tight">
                    {hidden ? "•••••••" : "Rp 1.250.000"}
                  </span>
                  <span className="text-xs text-white/80">IDR</span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <StatPill label="Bulan ini" value="Rp 320.000" />
                  <StatPill label="Transaksi" value="18x" />
                </div>
              </div>
              <button
                onClick={() => setHidden((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-2 text-xs font-medium hover:bg-white/20 active:bg-white/25"
                aria-label="Sembunyikan/lihat saldo"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  {hidden ? (
                    <>
                      <path d="M3 3l18 18" />
                      <path d="M10.58 10.58a3 3 0 004.24 4.24" />
                      <path d="M9.88 3.94A10.94 10.94 0 0112 4c5 0 9 4 10 8-.5 1.2-1.3 2.4-2.3 3.5" />
                      <path d="M6.1 6.1C4.2 7.6 2.8 9.6 2 12c1.7 4.1 6 8 10 8 1.2 0 2.3-.2 3.3-.6" />
                    </>
                  ) : (
                    <>
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" />
                      <circle cx="12" cy="12" r="3" />
                    </>
                  )}
                </svg>
                {hidden ? "Lihat" : "Sembunyikan"}
              </button>
            </div>

            {/* CTA buttons — only Deposit & Riwayat as requested */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link
                href="/wali/deposit"
                className="inline-flex h-11 w-full items-center justify-center rounded-2xl bg-white text-emerald-900 px-4 text-sm font-semibold hover:bg-emerald-50 active:bg-emerald-100 shadow"
              >
                Deposit
              </Link>
              <Link
                href="/wali/riwayat"
                className="inline-flex h-11 w-full items-center justify-center rounded-2xl bg-white/10 border border-white/30 text-white font-semibold hover:bg-white/15 active:bg-white/20"
              >
                Riwayat
              </Link>
            </div>
          </div>
        </section>

        {/* ===== Quick Actions (subtle, no heavy boxes) ===== */}
        <section className="mt-4 px-1">
          <ul className="grid grid-cols-4 gap-2">
            {actions.map((a) => (
              <li key={a.key}>
                <Link
                  href={a.href}
                  className="group flex flex-col items-center gap-1 rounded-2xl bg-emerald-700/5 ring-1 ring-emerald-900/10 px-2 py-3 text-center text-[12px] font-medium text-emerald-950 hover:bg-emerald-900/10 hover:ring-emerald-900/20 active:scale-95 transition"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-md group-active:scale-95">
                    <ActionIcon name={a.key} />
                  </span>
                  <span className="mt-1">{a.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* ===== Banner Carousel with Dots ===== */}
        <section className="mt-4 px-1">
          <div
            ref={scrollerRef}
            className="overflow-x-auto snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <div className="flex gap-3 w-full">
              {banners.map((b) => (
                <article
                  key={b.id}
                  className={`snap-start min-w-full rounded-3xl bg-emerald-700 p-4 text-white shadow-xl`}
                >
                  <p className="text-xs/4 opacity-90">Info Khusus Wali</p>
                  <h3 className="mt-1 text-base font-semibold">{b.title}</h3>
                  <p className="text-sm opacity-90">{b.sub}</p>
                  <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs">
                    <span>Pelajari</span>
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </div>
                </article>
              ))}
            </div>
          </div>
          {/* dots */}
          <div className="mt-2 flex items-center justify-center gap-2">
            {banners.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 w-4 rounded-full transition-all ${i === bannerIndex ? "bg-emerald-900" : "bg-emerald-200"}`}
              />
            ))}
          </div>
        </section>

        {/* ===== Menu List (clean, elegant) ===== */}
        <section className="mt-4 px-1">
          <div className="rounded-3xl bg-white/80 ring-1 ring-emerald-900/10 backdrop-blur-sm p-4 shadow-lg">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-emerald-950">Menu</h4>
              <span className="text-[11px] text-emerald-900 bg-emerald-100 ring-1 ring-emerald-200 px-2 py-0.5 rounded-full">Utama</span>
            </div>
            <ul className="mt-2 divide-y divide-emerald-900/10">
              {[
                { t: "Pengeluaran Santri", d: "Pantau belanja anak per hari/kategori.", href: "/wali/pengeluaran" },
                { t: "Pengumuman Pesantren", d: "Informasi kegiatan & edaran resmi.", href: "/wali/pengumuman" },
                { t: "Cicilan SPP (Opsional)", d: "Atur rencana cicilan & riwayat bayar.", href: "/wali/spp" },
                { t: "Pesan untuk Anak", d: "Akan dibacakan kasir saat transaksi.", href: "/wali/pesan" },
              ].map((m) => (
                <li key={m.t}>
                  <Link href={m.href} className="flex items-start justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-emerald-950">{m.t}</p>
                      <p className="text-[13px] text-emerald-900/80">{m.d}</p>
                    </div>
                    <svg className="h-5 w-5 shrink-0 text-emerald-900" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-3 rounded-2xl ring-1 ring-emerald-200 bg-emerald-50 p-3 text-[12px] text-emerald-950">
              <strong className="text-emerald-950">Catatan:</strong> Penarikan saldo koperasi hanya <strong>Rabu</strong>. Atur limit belanja di menu Pengeluaran.
            </div>
          </div>
        </section>

        {/* Spacer */}
        <div className="h-5" />
      </div>

      {/* ===== Sticky Bottom Bar ===== */}
    </main>
  );
}

// ===== Small Components =====
function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-full bg-white/15 px-2.5 py-1 text-[9px] font-medium">
      <span className="opacity-90">{label}</span> <span className="mx-1">•</span> <span>{value}</span>
    </div>
  );
}

/** Ikon minimal untuk quick actions — gaya simpel, modern */
function ActionIcon({ name }: { name: ActionKey }) {
  switch (name) {
    case "deposit":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case "riwayat":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3 3v5h5" />
          <path d="M3 3a9 9 0 109 9" />
          <path d="M12 7v5l3 3" />
        </svg>
      );
    case "pengeluaran":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 3v12" />
          <path d="M7 12h10" />
          <circle cx="12" cy="19" r="2" />
        </svg>
      );
    case "pengumuman":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3 11v-1a4 4 0 014-4h11" />
          <path d="M7 15v2a4 4 0 004 4h1" />
          <path d="M18 8v8" />
        </svg>
      );
    case "spp":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="3" y="4" width="18" height="14" rx="2" />
          <path d="M3 10h18" />
          <path d="M7 15h2" />
          <path d="M11 15h6" />
        </svg>
      );
    case "pesan":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M21 15a4 4 0 01-4 4H7l-4 4V7a4 4 0 014-4h10a4 4 0 014 4z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
  }
}
