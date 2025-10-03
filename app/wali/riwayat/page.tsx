"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

// ===== Types =====
type DepositStatus = "success" | "pending" | "failed";
type StatusFilter = "all" | DepositStatus;

type DepositTxn = {
  id: string;
  date: string; // ISO yyyy-mm-dd
  time: string; // HH:mm
  title: string; // contoh: Top Up QRIS
  method: string; // QRIS, Transfer, dll.
  amount: number; // selalu positif
  status: DepositStatus;
  proofUrl?: string; // URL gambar/halaman bukti bayar
  reference?: string; // no. referensi
};

// ===== Mock Data =====
const DEPOSITS: DepositTxn[] = [
  { id: "d1", date: "2025-10-02", time: "14:22", title: "Top Up QRIS", method: "BCA Mobile", amount: 150000, status: "success", proofUrl: "/proofs/d1.jpg", reference: "QR-98231" },
  { id: "d2", date: "2025-10-02", time: "09:05", title: "Transfer Bank", method: "Mandiri Livin'", amount: 250000, status: "pending", proofUrl: "/proofs/d2.jpg", reference: "TRF-55201" },
  { id: "d3", date: "2025-10-01", time: "19:10", title: "Top Up QRIS", method: "OVO", amount: 100000, status: "failed", reference: "QR-77540" },
  { id: "d4", date: "2025-09-30", time: "16:02", title: "Top Up QRIS", method: "Mandiri Livin'", amount: 200000, status: "success", proofUrl: "/proofs/d4.jpg", reference: "QR-66411" },
];

// ===== Utils =====
const currency = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

// ===== Page: Riwayat Deposit =====
export default function PageRiwayatDeposit() {
  const [status, setStatus] = useState<StatusFilter>("all");
  const [range, setRange] = useState<"today" | "week" | "month">("month");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const now = new Date();
    const start = new Date(now);
    if (range === "today") start.setHours(0, 0, 0, 0);
    if (range === "week") {
      const day = (now.getDay() + 6) % 7;
      start.setDate(now.getDate() - day);
      start.setHours(0, 0, 0, 0);
    }
    if (range === "month") {
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
    }

    return DEPOSITS.filter((t) => {
      const dt = new Date(`${t.date}T${t.time}:00`);
      if (dt < start) return false;
      if (status !== "all" && t.status !== status) return false;
      if (query) {
        const q = query.toLowerCase();
        const blob = `${t.title} ${t.method} ${t.reference ?? ""}`.toLowerCase();
        if (!blob.includes(q)) return false;
      }
      return true;
    });
  }, [status, range, query]);

  const groups = useMemo(() => {
    const map = new Map<string, DepositTxn[]>();
    for (const t of filtered) {
      const arr = map.get(t.date) ?? [];
      arr.push(t);
      map.set(t.date, arr);
    }
    return Array.from(map.entries()).sort((a, b) => (a[0] > b[0] ? -1 : 1));
  }, [filtered]);

  const totalIn = useMemo(
    () => filtered.reduce((s, t) => s + (t.status === "success" ? t.amount : 0), 0),
    [filtered]
  );

  // items ditikkan dengan tepat agar generic T terikat ke union yang benar
  const statusItems = [
    { key: "all", label: "Semua" },
    { key: "success", label: "Berhasil" },
    { key: "pending", label: "Menunggu" },
    { key: "failed", label: "Gagal" },
  ] as const satisfies { key: StatusFilter; label: string }[];

  return (
    <main className="min-h-dvh w-full bg-gradient-to-b from-emerald-50 to-white">
      <div className="mx-auto max-w-[430px] px-3">
        <div className="pt-[env(safe-area-inset-top)]" />

        {/* Top Bar */}
        <header className="px-1 pt-3 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/wali"
              aria-label="Kembali"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white border border-emerald-200 text-emerald-800 shadow-sm hover:bg-emerald-50"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </Link>
            <div className="min-w-0">
              <p className="text-[11px] text-emerald-800/70">Riwayat</p>
              <h1 className="text-base font-bold text-emerald-950 truncate">Deposit Masuk</h1>
            </div>
          </div>
          <Link
            href="/wali/deposit"
            className="inline-flex h-9 items-center gap-2 rounded-full bg-emerald-700 px-3 text-[12px] text-white shadow hover:opacity-95"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 5v14M5 12h14" />
            </svg>
            Deposit
          </Link>
        </header>

        {/* Summary */}
        <section className="px-1">
          <div className="rounded-2xl bg-white/80 ring-1 ring-emerald-900/10 backdrop-blur-sm p-4 shadow">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[11px] text-emerald-900/70">Total berhasil (rentang dipilih)</p>
                <p className="text-xl font-bold text-emerald-900">{currency(totalIn)}</p>
              </div>
              <StatusLegend />
            </div>
          </div>
        </section>

        {/* Controls */}
        <section className="mt-3 px-1">
          <div className="rounded-2xl bg-white/80 ring-1 ring-emerald-900/10 backdrop-blur-sm p-3 shadow">
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 rounded-xl bg-emerald-900/5 ring-1 ring-emerald-900/10 px-3">
                  <svg className="h-4 w-4 shrink-0 text-emerald-900/70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <circle cx="11" cy="11" r="8" />
                    <path d="M21 21l-4.3-4.3" />
                  </svg>
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Cari: QRIS, Mandiri, referensi..."
                    className="h-9 w-full bg-transparent text-sm text-emerald-950 placeholder:text-emerald-900/50 outline-none"
                  />
                </div>
              </div>

              {/* ✅ Tanpa any, generic terikat ke StatusFilter */}
              <Segmented<StatusFilter>
                value={status}
                onChange={setStatus}
                items={statusItems}
              />
            </div>

            <div className="mt-3 flex items-center gap-1 text-[12px]">
              <Chip active={range === "today"} onClick={() => setRange("today")}>Hari ini</Chip>
              <Chip active={range === "week"} onClick={() => setRange("week")}>Minggu ini</Chip>
              <Chip active={range === "month"} onClick={() => setRange("month")}>Bulan ini</Chip>
            </div>
          </div>
        </section>

        {/* List */}
        <section className="mt-3 px-1">
          {groups.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="space-y-4">
              {groups.map(([date, items]) => (
                <div key={date} className="rounded-2xl bg-white/80 ring-1 ring-emerald-900/10 backdrop-blur-sm p-3 shadow">
                  <div className="flex items-center justify-between pb-2">
                    <h3 className="text-[13px] font-semibold text-emerald-950">{formatDate(date)}</h3>
                    <span className="text-[11px] text-emerald-900/70">{items.length} deposit</span>
                  </div>
                  <ul className="divide-y divide-emerald-900/10">
                    {items.map((t) => (
                      <DepositItem key={t.id} t={t} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="h-24" />
      </div>
    </main>
  );
}

// ===== Components =====

// ✅ Komponen Segmented generic agar type aman & tanpa any
function Segmented<T extends string>({
  value,
  onChange,
  items,
}: {
  value: T;
  onChange: (v: T) => void;
  items: { key: T; label: string }[];
}) {
  return (
    <div className="inline-flex rounded-xl ring-1 ring-emerald-900/15 bg-emerald-900/5 p-1">
      {items.map((it) => {
        const active = value === it.key;
        return (
          <button
            key={it.key}
            onClick={() => onChange(it.key)}
            className={`h-8 px-3 rounded-lg text-[12px] font-medium transition ${
              active ? "bg-emerald-700 text-white shadow" : "text-emerald-900 hover:bg-emerald-900/10"
            }`}
          >
            {it.label}
          </button>
        );
      })}
    </div>
  );
}

function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 ring-1 text-[12px] transition ${
        active ? "bg-emerald-700 text-white ring-emerald-700 shadow" : "bg-white text-emerald-900 ring-emerald-200 hover:bg-emerald-50"
      }`}
    >
      {children}
    </button>
  );
}

function StatusLegend() {
  return (
    <div className="flex items-center text-black gap-2 text-[11px]">
      <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-emerald-700 inline-block" /> Berhasil</span>
      <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-amber-500 inline-block" /> Menunggu</span>
      <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-rose-600 inline-block" /> Gagal</span>
    </div>
  );
}

function StatusBadge({ s }: { s: DepositStatus }) {
  if (s === "success") return <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700 text-white px-2 py-0.5 text-[11px]">{checkIcon()} Berhasil</span>;
  if (s === "pending") return <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-900 ring-1 ring-amber-300 px-2 py-0.5 text-[11px]">{clockIcon()} Menunggu</span>;
  return <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 text-rose-900 ring-1 ring-rose-300 px-2 py-0.5 text-[11px]">{xIcon()} Gagal</span>;
}

function ProofButton({ url }: { url?: string }) {
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full ring-1 ring-emerald-200 px-2 py-0.5 text-[11px] text-emerald-900 hover:bg-emerald-50">
      {imageIcon()} Bukti Bayar
    </a>
  );
}

function DepositItem({ t }: { t: DepositTxn }) {
  return (
    <li className="flex items-center justify-between py-2">
      <div className="flex items-center gap-3 min-w-0">
        <div className="h-10 w-10 grid place-items-center rounded-xl bg-emerald-700 text-white">
          {plusIcon()}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-emerald-950 truncate">{t.title}</p>
          <p className="text-[12px] text-emerald-900/70 truncate">
            {t.method} • {t.reference ?? "–"}
          </p>
          <div className="mt-1 flex items-center gap-2">
            <StatusBadge s={t.status} />
            <ProofButton url={t.proofUrl} />
          </div>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm font-semibold text-emerald-700">+{currency(t.amount)}</p>
        <p className="text-[11px] text-emerald-900/60">{t.time}</p>
      </div>
    </li>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl bg-white/80 ring-1 ring-emerald-900/10 backdrop-blur-sm p-6 text-center text-emerald-900">
      <div className="mx-auto mb-2 h-12 w-12 rounded-2xl bg-emerald-700 grid place-items-center text-white">{searchIcon()}</div>
      <p className="font-semibold">Belum ada deposit</p>
      <p className="text-[13px] text-emerald-900/70">Coba ubah status, rentang waktu, atau kata kunci.</p>
    </div>
  );
}

// ===== Icons =====
function plusIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
function checkIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}
function clockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  );
}
function xIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}
function imageIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path d="M21 15l-5-5L5 21" />
    </svg>
  );
}
function searchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="11" cy="11" r="8" />
      <path d="M21 21l-4.3-4.3" />
    </svg>
  );
}
