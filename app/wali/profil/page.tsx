"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import BottomNav from "../_components/BottomNav";
import {
  QrCode,
  UserRound,
  Shield,
  Bell,
  CheckCircle2,
  HelpCircle,
  FileText,
  ChevronRight,
} from "lucide-react";

// =====================================
//  Dompet Santri – Profile Page (Remix)
//  Modern emerald look, glass surfaces,
//  better hierarchy, spacing, and polish.
// =====================================

type Tab = "dompet" | "santri";

export default function PageProfil() {
  const [tab, setTab] = useState<Tab>("dompet");

  return (
    <main className="min-h-dvh w-full bg-emerald-50/60">
      {/* Safe area */}
      <div className="pt-[env(safe-area-inset-top)]" />

      {/* ====== HERO ====== */}
      <section className="relative mx-auto w-full max-w-[430px] overflow-hidden rounded-b-[28px] bg-gradient-to-b from-emerald-700 via-emerald-700 to-emerald-800 text-white shadow-xl">
        {/* Decorative blobs */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -right-28 -bottom-28 h-60 w-60 rounded-full bg-white/10 blur-2xl" />

        {/* Top Bar */}
        <div className="flex items-center justify-between px-5 pt-4">
          <div className="text-sm/none font-medium tracking-wide text-white/90">Profil</div>
          <Link
            href="/wali/qr"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[12px] font-medium ring-1 ring-white/25 transition hover:bg-white/20"
          >
            <QrCode className="h-4 w-4" /> QR Saya
          </Link>
        </div>

        {/* Tabs */}
        <div className="mt-3 flex justify-center px-5">
          <div className="inline-flex rounded-2xl bg-white/15 p-1 ring-1 ring-white/20 backdrop-blur-sm">
            <TabButton active={tab === "dompet"} onClick={() => setTab("dompet")}>
              Dompet
            </TabButton>
            <TabButton active={tab === "santri"} onClick={() => setTab("santri")}>
              Santri
            </TabButton>
          </div>
        </div>

        {/* Identity Card */}
        <div className="px-5 pb-8 pt-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="flex items-center gap-3 rounded-2xl bg-white/10 p-3 ring-1 ring-white/25 backdrop-blur-md"
          >
            <div className="relative h-12 w-12 overflow-hidden rounded-2xl border border-white/25">
              <Image src="/avatar-placeholder.jpg" alt="Avatar" fill className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-base font-semibold tracking-tight">AHMAD FAUZY</h1>
              <p className="truncate text-[12px] text-white/85">0858•••6768</p>
            </div>
            <div className="grid gap-1 text-right">
              <p className="text-[10px] text-white/70">Saldo</p>
              <p className="text-sm font-bold">Rp 1.250.000</p>
            </div>
          </motion.div>

          {/* Stat Chips */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Chip label="Transaksi Bulan Ini" value="18x" />
            <Chip label="Status Verifikasi" value="Terverifikasi" positive />
          </div>
        </div>
      </section>

      {/* ====== CONTENT ====== */}
      <section className="mx-auto -mt-2 w-full max-w-[430px] px-5 pb-28">
        <div className="rounded-3xl bg-white/90 p-3 shadow-lg ring-1 ring-emerald-900/10 backdrop-blur-sm">
          {/* PERSONAL */}
          <div className="overflow-hidden rounded-2xl ring-1 ring-emerald-900/10">
            <SectionHeader title="Personal" />
            <ul className="divide-y divide-emerald-900/10">
              <MenuItem
                href="/wali/profil/pengaturan"
                title="Pengaturan Profil"
                desc="Nama, foto, dan nomor telepon"
                icon={<UserRound className="h-5 w-5" />}
              />
              <MenuItem
                href="/wali/profil/keamanan"
                title="Pengaturan Keamanan"
                desc="PIN kasir & sandi akun"
                icon={<Shield className="h-5 w-5" />}
              />
              <MenuItem
                href="/wali/profil/notifikasi"
                title="Pengaturan Notifikasi"
                desc="Push & email"
                icon={<Bell className="h-5 w-5" />}
              />
              <MenuItem
                href="/wali/profil/verifikasi"
                title="Verifikasi"
                desc="Status & kelengkapan data"
                icon={<CheckCircle2 className="h-5 w-5" />}
              />
            </ul>
          </div>

          {/* SUPPORT & LEGAL */}
          <div className="mt-4 overflow-hidden rounded-2xl ring-1 ring-emerald-900/10">
            <SectionHeader title="Bantuan & Legal" />
            <ul className="divide-y divide-emerald-900/10">
              <MenuItem
                href="/wali/support"
                title="Pusat Bantuan"
                desc="FAQ dan hubungi kami"
                icon={<HelpCircle className="h-5 w-5" />}
              />
              <MenuItem
                href="/wali/legal/syarat"
                title="Syarat & Ketentuan"
                desc="Kebijakan layanan"
                icon={<FileText className="h-5 w-5" />}
              />
            </ul>
          </div>

          {/* FOOTER */}
          <div className="mt-4 text-center text-[11px] text-emerald-900/60">Versi 1.0.0</div>
        </div>

        {/* Spacer untuk memberi jarak dari bottom bar fixed */}
        <div className="h-24" />
      </section>

      {/* ===== BottomNav fixed (independen dari scroll, di atas elemen lain) ===== */}
      <div className="fixed inset-x-0 bottom-0 z-50">
        <div className="mx-auto max-w-[430px] px-1">
          <div className="rounded-t-2xl border border-emerald-900/10 bg-white/95 shadow-lg ring-1 ring-black/5 backdrop-blur supports-[backdrop-filter]:bg-white/75">
            <BottomNav />
            <div className="h-[env(safe-area-inset-bottom)]" />
          </div>
        </div>
      </div>
    </main>
  );
}

// ====== UI Atoms ======
function TabButton({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`h-8 rounded-xl px-4 text-[12px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
        active ? "bg-white text-emerald-800 shadow" : "text-white/85 hover:bg-white/10"
      }`}
    >
      {children}
    </button>
  );
}

function Chip({ label, value, positive }: { label: string; value: string; positive?: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2 text-white ring-1 ring-white/20">
      <span className="text-[11px] text-white/80">{label}</span>
      <span className={`text-[12px] font-semibold ${positive ? "text-emerald-100" : "text-white"}`}>
        {value}
      </span>
    </div>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-between rounded-t-2xl bg-emerald-900/5 px-4 py-2">
      <span className="text-[12px] font-medium text-emerald-900/80">{title}</span>
    </div>
  );
}

function MenuItem({
  href,
  title,
  desc,
  icon,
}: {
  href: string;
  title: string;
  desc?: string;
  icon: ReactNode;
}) {
  return (
    <li className="relative">
      <Link
        href={href}
        className="group flex items-start justify-between gap-3 px-4 py-3 transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/30"
      >
        <div className="min-w-0 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-100 text-emerald-800 ring-1 ring-emerald-900/10">
            {icon}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-emerald-950">{title}</p>
            {desc ? <p className="truncate text-[12px] text-emerald-900/70">{desc}</p> : null}
          </div>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-emerald-700 transition group-hover:translate-x-0.5" />
      </Link>
    </li>
  );
}
