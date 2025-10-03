"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";


// ===== Types =====

type Spend = {
  id: string;
  date: string; // yyyy-mm-dd
  time: string; // HH:mm
  title: string; // nama item/toko
  note?: string; // catatan
  category: CategoryKey;
  amount: number; // positif (keluar)
};

type CategoryKey = "Snack" | "Makan" | "Minum" | "Sekolah" | "Kebutuhan" | "Lainnya";

type RangeKey = "today" | "week" | "month";

type GroupKey = "date" | "category";

// ===== Mock Data =====
const SPENDS: Spend[] = [
  { id: "s1", date: "2025-10-02", time: "08:45", title: "Roti & Susu", note: "Pagi", category: "Snack", amount: 18000 },
  { id: "s2", date: "2025-10-02", time: "12:10", title: "Pulpen & Buku Catatan", category: "Sekolah", amount: 24500 },
  { id: "s3", date: "2025-10-01", time: "09:05", title: "Mie Gelas", category: "Snack", amount: 7000 },
  { id: "s4", date: "2025-10-01", time: "16:22", title: "Air Mineral 600ml", category: "Minum", amount: 5000 },
  { id: "s5", date: "2025-09-30", time: "10:30", title: "Buku Tulis 38 Lbr", category: "Sekolah", amount: 12000 },
  { id: "s6", date: "2025-09-30", time: "17:40", title: "Sabun Cuci", category: "Kebutuhan", amount: 14500 },
  { id: "s7", date: "2025-10-02", time: "18:20", title: "Nasi Kotak", category: "Makan", amount: 22000 },
];

const CATEGORY_MAP: Record<CategoryKey, { icon: ReactNode }> = {
  Snack: { icon: snackIcon() },
  Makan: { icon: mealIcon() },
  Minum: { icon: drinkIcon() },
  Sekolah: { icon: penIcon() },
  Kebutuhan: { icon: bagIcon() },
  Lainnya: { icon: dotsIcon() },
};

// ===== Utils =====
const currency = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

function startOfRange(r: RangeKey, now = new Date()) {
  const start = new Date(now);
  if (r === "today") {
    start.setHours(0, 0, 0, 0);
  } else if (r === "week") {
    const day = (now.getDay() + 6) % 7; // Senin = 0
    start.setDate(now.getDate() - day);
    start.setHours(0, 0, 0, 0);
  } else {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  }
  return start;
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("id-ID", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });
}

// ===== Page =====
export default function PagePengeluaran() {
  const [range, setRange] = useState<RangeKey>("month");
  const [query, setQuery] = useState("");
  const [groupBy, setGroupBy] = useState<GroupKey>("date");
  const [cat, setCat] = useState<"All" | CategoryKey>("All");

  const filtered = useMemo(() => {
    const start = startOfRange(range);
    return SPENDS.filter((s) => {
      const dt = new Date(`${s.date}T${s.time}:00`);
      if (dt < start) return false;
      if (cat !== "All" && s.category !== cat) return false;
      if (query) {
        const q = query.toLowerCase();
        const blob = `${s.title} ${s.note ?? ""} ${s.category}`.toLowerCase();
        if (!blob.includes(q)) return false;
      }
      return true;
    });
  }, [range, query, cat]);

  const totalOut = useMemo(() => filtered.reduce((sum, s) => sum + s.amount, 0), [filtered]);

  const byCategory = useMemo(() => {
    const map = new Map<CategoryKey, number>();
    for (const s of filtered) {
      map.set(s.category, (map.get(s.category) ?? 0) + s.amount);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [filtered]);

  const grouped = useMemo(() => {
    if (groupBy === "date") {
      const map = new Map<string, Spend[]>();
      for (const s of filtered) {
        const arr = map.get(s.date) ?? [];
        arr.push(s);
        map.set(s.date, arr);
      }
      return Array.from(map.entries()).sort((a, b) => (a[0] > b[0] ? -1 : 1));
    }
    // category
    const cmap = new Map<CategoryKey, Spend[]>();
    for (const s of filtered) {
      const arr = cmap.get(s.category) ?? [];
      arr.push(s);
      cmap.set(s.category, arr);
    }
    return Array.from(cmap.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filtered, groupBy]);

  return (
    <main className="min-h-dvh w-full bg-gradient-to-b from-emerald-50 to-white">
      <div className="mx-auto max-w-[430px] px-3">
        <div className="pt-[env(safe-area-inset-top)]" />

        {/* Top Bar */}
        <header className="px-1 pt-3 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <Link href="/wali" aria-label="Kembali" className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white border border-emerald-200 text-emerald-800 shadow-sm hover:bg-emerald-50">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </Link>
            <div className="min-w-0">
              <p className="text-[11px] text-emerald-800/70">Ringkasan</p>
              <h1 className="text-base font-bold text-emerald-950 truncate">Pengeluaran Santri</h1>
            </div>
          </div>
          <div className="inline-flex items-center gap-2">
            <button onClick={() => setGroupBy(groupBy === "date" ? "category" : "date")} className="inline-flex h-9 items-center gap-2 rounded-full bg-white border border-emerald-200 px-3 text-[12px] text-emerald-900 shadow-sm hover:bg-emerald-50">
              {groupBy === "date" ? groupIcon() : calendarIcon()} {groupBy === "date" ? "Per Kategori" : "Per Tanggal"}
            </button>
          </div>
        </header>

        {/* Summary */}
        <section className="px-1">
          <div className="rounded-2xl bg-white/80 ring-1 ring-emerald-900/10 backdrop-blur-sm p-4 shadow">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[11px] text-emerald-900/70">Total pengeluaran (rentang dipilih)</p>
                <p className="text-xl font-bold text-emerald-900">{currency(totalOut)}</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {byCategory.slice(0, 4).map(([k, v]) => (
                  <div key={k} className="flex items-center gap-2 rounded-xl bg-emerald-900/5 ring-1 ring-emerald-900/10 px-2.5 py-1.5">
                    <div className="h-6 w-6 grid place-items-center rounded-lg bg-emerald-700 text-white">
                      {CATEGORY_MAP[k].icon}
                    </div>
                    <div>
                      <p className="text-[12px] text-emerald-950 font-medium">{k}</p>
                      <p className="text-[11px] text-emerald-900/70">{currency(v)}</p>
                    </div>
                  </div>
                ))}
              </div>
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
                    placeholder="Cari item/kategori/catatan..."
                    className="h-9 w-full bg-transparent text-sm text-emerald-950 placeholder:text-emerald-900/50 outline-none"
                  />
                </div>
              </div>
              <Segmented<RangeKey>
                value={range}
                onChange={setRange}
                items={[
                  { key: "today", label: "Hari" },
                  { key: "week", label: "Minggu" },
                  { key: "month", label: "Bulan" },
                ]}
              />
            </div>
            <div className="mt-3 flex items-center gap-1 overflow-x-auto">
              <CatChip active={cat === "All"} onClick={() => setCat("All")}>Semua</CatChip>
              {(["Snack","Makan","Minum","Sekolah","Kebutuhan","Lainnya"] as CategoryKey[]).map((c) => (
                <CatChip key={c} active={cat === c} onClick={() => setCat(c)}>{c}</CatChip>
              ))}
            </div>
          </div>
        </section>

        {/* List */}
        <section className="mt-3 px-1">
          {grouped.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="space-y-4">
              {grouped.map(([key, items]) => (
                <div key={String(key)} className="rounded-2xl bg-white/80 ring-1 ring-emerald-900/10 backdrop-blur-sm p-3 shadow">
                  <div className="flex items-center justify-between pb-2">
                    <h3 className="text-[13px] font-semibold text-emerald-950">
                      {groupBy === "date" ? formatDate(key as string) : (key as CategoryKey)}
                    </h3>
                    <span className="text-[11px] text-emerald-900/70">{items.length} item • {currency(items.reduce((s: number, i: Spend) => s + i.amount, 0))}</span>
                  </div>
                  <ul className="divide-y divide-emerald-900/10">
                    {items.map((t: Spend) => (
                      <SpendItem key={t.id} s={t} />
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
function Segmented<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { key: T; label: string }[]; }) {
  return (
    <div className="inline-flex rounded-xl ring-1 ring-emerald-900/15 bg-emerald-900/5 p-1">
      {items.map((it) => {
        const active = value === it.key;
        return (
          <button
            key={it.key}
            onClick={() => onChange(it.key)}
            className={`h-8 px-3 rounded-lg text-[12px] font-medium transition ${active ? "bg-emerald-700 text-white shadow" : "text-emerald-900 hover:bg-emerald-900/10"}`}
          >
            {it.label}
          </button>
        );
      })}
    </div>
  );
}

function CatChip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`inline-flex items-center gap-1 rounded-full px-3 py-1 ring-1 text-[12px] transition ${active ? "bg-emerald-700 text-white ring-emerald-700 shadow" : "bg-white text-emerald-900 ring-emerald-200 hover:bg-emerald-50"}`}>
      {children}
    </button>
  );
}

function SpendItem({ s }: { s: Spend }) {
  return (
    <li className="flex items-center justify-between py-2">
      <div className="flex items-center gap-3 min-w-0">
        <div className="h-10 w-10 grid place-items-center rounded-xl bg-emerald-900/5 text-emerald-900">
          {CATEGORY_MAP[s.category].icon}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-emerald-950 truncate">{s.title}</p>
          <p className="text-[12px] text-emerald-900/70 truncate">{s.category} • {s.time}{s.note ? ` • ${s.note}` : ""}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm font-semibold text-emerald-950">-{currency(s.amount)}</p>
      </div>
    </li>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl bg-white/80 ring-1 ring-emerald-900/10 backdrop-blur-sm p-6 text-center text-emerald-900">
      <div className="mx-auto mb-2 h-12 w-12 rounded-2xl bg-emerald-700 grid place-items-center text-white">{listIcon()}</div>
      <p className="font-semibold">Belum ada pengeluaran</p>
      <p className="text-[13px] text-emerald-900/70">Coba ubah rentang waktu, kategori, atau kata kunci.</p>
    </div>
  );
}

// ===== Icons (stroke currentColor) =====
function snackIcon() { return (<svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M4 10h16"/><path d="M7 10v6a5 5 0 0010 0v-6"/><path d="M8 6h8"/></svg>); }
function mealIcon() { return (<svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M4 3v7a2 2 0 002 2h2V3"/><path d="M14 3v9a3 3 0 003 3h3"/></svg>); }
function drinkIcon() { return (<svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M3 3h18"/><path d="M8 3l1 12a3 3 0 003 3 3 3 0 003-3l1-12"/><path d="M12 18v3"/></svg>); }
function penIcon() { return (<svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>); }
function bagIcon() { return (<svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M6 2l.344 2H18l.667 4H5.333L6 2z"/><path d="M3 8h18l-1.2 11.2A2 2 0 0117.81 21H6.19a2 2 0 01-1.99-1.8L3 8z"/></svg>); }
function dotsIcon() { return (<svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>); }
function listIcon() { return (<svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><circle cx="3.5" cy="6" r="1.5"/><circle cx="3.5" cy="12" r="1.5"/><circle cx="3.5" cy="18" r="1.5"/></svg>); }
function calendarIcon() { return (<svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>); }
function groupIcon() { return (<svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M3 7h18"/><path d="M3 12h18"/><path d="M3 17h18"/></svg>); }
