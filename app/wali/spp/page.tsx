"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ReactNode } from "react";

/* ================= Types ================= */

type PlanStatus = "active" | "completed" | "none";
type InstallmentStatus = "due" | "paid" | "overdue" | "upcoming";

type Plan = {
  id: string;
  student: string;
  academicYear: string; // 2025/2026
  total: number; // total SPP
  downPayment?: number;
  startMonth: string; // ISO yyyy-mm-01
  months: number; // lama cicilan
  monthlyAmount: number;
  status: PlanStatus;
};

type Installment = {
  planId: string;
  seq: number; // 1..months
  dueDate: string; // ISO yyyy-mm-dd
  amount: number;
  status: InstallmentStatus;
  paidAt?: string; // ISO date-time
  receiptUrl?: string;
};

type Payment = {
  id: string;
  planId: string;
  date: string; // ISO date-time
  amount: number;
  channel: "Koperasi" | "Transfer" | "QRIS";
  note?: string;
  receiptUrl?: string;
};

/* ================= Mock Data ================= */

const PLAN: Plan = {
  id: "p1",
  student: "Ahmad Fauzy",
  academicYear: "2025/2026",
  total: 2_400_000,
  downPayment: 200_000,
  startMonth: "2025-09-01",
  months: 10,
  monthlyAmount: 220_000,
  status: "active",
};

const INSTALLMENTS: Installment[] = [
  { planId: "p1", seq: 1, dueDate: "2025-09-10", amount: 220_000, status: "paid", paidAt: "2025-09-09T10:15:00+07:00", receiptUrl: "/receipts/spp-1.jpg" },
  { planId: "p1", seq: 2, dueDate: "2025-10-10", amount: 220_000, status: "due" },
  { planId: "p1", seq: 3, dueDate: "2025-11-10", amount: 220_000, status: "upcoming" },
  { planId: "p1", seq: 4, dueDate: "2025-12-10", amount: 220_000, status: "upcoming" },
  { planId: "p1", seq: 5, dueDate: "2026-01-10", amount: 220_000, status: "upcoming" },
  { planId: "p1", seq: 6, dueDate: "2026-02-10", amount: 220_000, status: "upcoming" },
  { planId: "p1", seq: 7, dueDate: "2026-03-10", amount: 220_000, status: "upcoming" },
  { planId: "p1", seq: 8, dueDate: "2026-04-10", amount: 220_000, status: "upcoming" },
  { planId: "p1", seq: 9, dueDate: "2026-05-10", amount: 220_000, status: "upcoming" },
  { planId: "p1", seq: 10, dueDate: "2026-06-10", amount: 220_000, status: "upcoming" },
];

const PAYMENTS: Payment[] = [
  { id: "pay1", planId: "p1", date: "2025-09-09T10:15:00+07:00", amount: 220_000, channel: "QRIS", note: "Cicilan 1", receiptUrl: "/receipts/spp-1.jpg" },
];

/* ================= Utils ================= */

const currency = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

function formatDate(iso: string, withTime = false) {
  const d = new Date(iso);
  return withTime
    ? d.toLocaleString("id-ID", { weekday: "long", day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("id-ID", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });
}

/* ================= Page ================= */

export default function PageSPP() {
  const [status, setStatus] = useState<InstallmentStatus | "all">("all");
  const [view, setView] = useState<"plan" | "history">("plan");

  const paidTotal = useMemo(() => INSTALLMENTS.filter((i) => i.status === "paid").reduce((s, i) => s + i.amount, 0), []);
  const remaining = Math.max(PLAN.total - (PLAN.downPayment ?? 0) - paidTotal, 0);
  const next = useMemo(() => INSTALLMENTS.find((i) => i.status === "due" || i.status === "upcoming") ?? null, []);
  const paidMonths = INSTALLMENTS.filter((i) => i.status === "paid").length;
  const progressPct = Math.round((paidMonths / PLAN.months) * 100);

  const filteredInst = useMemo(
    () => INSTALLMENTS.filter((i) => (status === "all" ? true : i.status === status)),
    [status]
  );

  return (
    <main className="min-h-dvh w-full bg-[radial-gradient(90%_60%_at_50%_-10%,#d1fae59e,transparent_60%),linear-gradient(#f7fffade,#ffffff)]">
      <div className="mx-auto max-w-[430px] px-3">
        <div className="pt-[env(safe-area-inset-top)]" />

        {/* ===== Top Bar ===== */}
        <header className="px-1 pt-3 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/wali"
              aria-label="Kembali"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white border border-emerald-200 text-emerald-800 shadow-sm hover:bg-emerald-50 active:scale-95"
            >
              <IconChevronLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <p className="text-[11px] text-emerald-800/70">SPP</p>
              <h1 className="text-base font-bold text-emerald-950 truncate">Cicilan SPP</h1>
            </div>
          </div>

          <Segmented<"plan" | "history">
            value={view}
            onChange={setView}
            items={[
              { key: "plan", label: "Rencana" },
              { key: "history", label: "Riwayat" },
            ]}
          />
        </header>

        {/* ===== Summary Card ===== */}
        <section className="px-1">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-700 to-emerald-800 p-4 text-white shadow">
            <div className="absolute -top-10 -right-16 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[11px] text-white/85">Tahun Ajaran {PLAN.academicYear}</p>
                <p className="mt-1 text-xl font-bold">{PLAN.student}</p>
                <div className="mt-1 text-[12px] text-white/90">
                  Total: {currency(PLAN.total)}
                  {PLAN.downPayment ? ` • DP ${currency(PLAN.downPayment)}` : ""}
                </div>
                <div className="mt-1 text-[12px] text-white/90">
                  Cicilan: {PLAN.months}x • {currency(PLAN.monthlyAmount)}/bulan
                </div>
              </div>

              <div className="text-right">
                {next ? (
                  <div className="inline-flex flex-col items-end rounded-xl bg-white/10 px-3 py-2 text-[12px]">
                    <span className="opacity-90">Jatuh Tempo berikutnya</span>
                    <span className="font-semibold">{formatDate(next.dueDate)}</span>
                    <span className="mt-0.5">{currency(next.amount)}</span>
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-1 text-[12px]">
                    Selesai
                  </span>
                )}
              </div>
            </div>

            {/* Progress */}
            <div className="mt-3 rounded-xl bg-white/10 p-3">
              <div className="flex items-center justify-between text-[12px]">
                <span className="opacity-90">Progres</span>
                <span className="font-semibold">{paidMonths}/{PLAN.months} • {progressPct}%</span>
              </div>
              <div className="mt-2 h-2 w-full rounded-full bg-white/20">
                <div
                  className="h-2 rounded-full bg-white"
                  style={{ width: `${Math.min(Math.max(progressPct, 0), 100)}%` }}
                />
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-center text-[12px]">
                <div className="rounded-lg bg-white/10 p-2">
                  <div className="opacity-90">Dibayar</div>
                  <div className="font-semibold">{currency(paidTotal)}</div>
                </div>
                <div className="rounded-lg bg-white/10 p-2">
                  <div className="opacity-90">Sisa</div>
                  <div className="font-semibold">{currency(remaining)}</div>
                </div>
                <div className="rounded-lg bg-white/10 p-2">
                  <div className="opacity-90">Mulai</div>
                  <div className="font-semibold">{formatDate(PLAN.startMonth)}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== Views ===== */}
        {view === "plan" ? (
          <>
            {/* Controls */}
            <section className="mt-3 px-1">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-sm font-semibold text-emerald-950">Jadwal Cicilan</h2>
                <div className="overflow-x-auto -mx-1 px-1">
                  <Segmented<InstallmentStatus | "all">
                    size="sm"
                    value={status}
                    onChange={setStatus}
                    items={[
                      { key: "all", label: "Semua" },
                      { key: "due", label: "Jatuh Tempo" },
                      { key: "overdue", label: "Terlambat" },
                      { key: "upcoming", label: "Mendatang" },
                      { key: "paid", label: "Lunas" },
                    ]}
                  />
                </div>
              </div>
            </section>

            {/* Installments */}
            <section className="mt-3 px-1">
              <div className="rounded-2xl bg-white/80 ring-1 ring-emerald-900/10 backdrop-blur-sm p-3 shadow">
                {filteredInst.length === 0 ? (
                  <EmptyState title="Tidak ada cicilan" subtitle="Semua lunas atau filter terlalu ketat." />
                ) : (
                  <ul className="divide-y divide-emerald-900/10">
                    {filteredInst.map((it) => (
                      <InstallmentRow key={it.seq} it={it} />
                    ))}
                  </ul>
                )}
              </div>
            </section>

            {/* Admin Template (optional) */}
            <section className="mt-3 px-1">
              <div className="rounded-2xl bg-white/80 ring-1 ring-emerald-900/10 backdrop-blur-sm p-3 shadow">
                <h3 className="text-sm font-semibold text-emerald-950">Rencana Cicilan (Template Admin)</h3>
                <p className="text-[12px] text-emerald-900/70">
                  Hubungkan ke panel admin/API untuk membuat atau mengubah rencana.
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Field label="Total SPP">
                    <input className="h-9 w-full rounded-lg ring-1 ring-emerald-200 px-2 text-sm outline-none" placeholder="2.400.000" />
                  </Field>
                  <Field label="Uang Muka (ops)">
                    <input className="h-9 w-full rounded-lg ring-1 ring-emerald-200 px-2 text-sm outline-none" placeholder="200.000" />
                  </Field>
                  <Field label="Mulai Bulan">
                    <input type="month" className="h-9 w-full rounded-lg ring-1 ring-emerald-200 px-2 text-sm outline-none" />
                  </Field>
                  <Field label="Tenor (bulan)">
                    <input type="number" min={1} className="h-9 w-full rounded-lg ring-1 ring-emerald-200 px-2 text-sm outline-none" placeholder="10" />
                  </Field>
                </div>
                <div className="mt-2 flex gap-2">
                  <button className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-3 h-9 text-sm text-white shadow hover:opacity-95">
                    Simpan Rencana
                  </button>
                  <button className="inline-flex items-center gap-2 rounded-lg ring-1 ring-emerald-200 px-3 h-9 text-sm text-emerald-900 hover:bg-emerald-50">
                    Reset
                  </button>
                </div>
              </div>
            </section>
          </>
        ) : (
          /* History View */
          <section className="mt-3 px-1">
            <div className="rounded-2xl bg-white/80 ring-1 ring-emerald-900/10 backdrop-blur-sm p-3 shadow">
              <h2 className="text-sm font-semibold text-emerald-950">Riwayat Pembayaran</h2>
              {PAYMENTS.length === 0 ? (
                <EmptyState title="Belum ada pembayaran" subtitle="Pembayaran yang berhasil akan muncul di sini." />
              ) : (
                <ul className="divide-y divide-emerald-900/10 mt-2">
                  {PAYMENTS.map((p) => (
                    <li key={p.id} className="py-2 flex items-center justify-between">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-emerald-950">{p.note ?? "Pembayaran"}</p>
                        <p className="text-[12px] text-emerald-900/70">
                          {formatDate(p.date, true)} • {p.channel}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-emerald-700">{currency(p.amount)}</p>
                        {p.receiptUrl ? (
                          <a
                            href={p.receiptUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[11px] text-emerald-900/80 underline"
                          >
                            Bukti
                          </a>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}

        <div className="h-16" />
      </div>
    </main>
  );
}

/* ================= Reusable Components ================= */

function Segmented<T extends string>({
  value,
  onChange,
  items,
  size = "md",
}: {
  value: T;
  onChange: (v: T) => void;
  items: { key: T; label: string }[];
  size?: "sm" | "md";
}) {
  const btnSize = size === "sm" ? "h-7 px-2 text-[11px]" : "h-8 px-3 text-[12px]";
  const wrapPad = size === "sm" ? "p-0.5" : "p-1";

  return (
    <div className={`inline-flex rounded-xl ring-1 ring-emerald-900/15 bg-emerald-900/5 ${wrapPad}`}>
      {items.map((it) => {
        const active = value === it.key;
        return (
          <button
            key={it.key}
            onClick={() => onChange(it.key)}
            className={`${btnSize} rounded-lg font-medium transition ${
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

function InstallmentRow({ it }: { it: Installment }) {
  const color =
    it.status === "paid"
      ? "text-emerald-700"
      : it.status === "overdue"
      ? "text-rose-600"
      : it.status === "due"
      ? "text-amber-700"
      : "text-emerald-950";

  const showPay = it.status === "due" || it.status === "overdue";

  return (
    <li className="py-3 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-emerald-950">
          Cicilan #{it.seq} • {formatDate(it.dueDate)}
        </p>
        <p className="text-[12px] text-emerald-900/70">
          Status: <StatusBadge status={it.status} /> {it.paidAt ? ` • Lunas: ${formatDate(it.paidAt, true)}` : ""}
        </p>
      </div>
      <div className="text-right shrink-0">
        <p className={`text-sm font-semibold ${color}`}>
          {it.status === "paid" ? "Lunas " : ""}
          {currency(it.amount)}
        </p>
        <div className="mt-1 flex items-center justify-end gap-2">
          {it.receiptUrl ? (
            <a
              href={it.receiptUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[11px] underline text-emerald-900/80"
            >
              Bukti
            </a>
          ) : null}
          {showPay ? (
            <Link
              href={`/wali/deposit?tag=spp&seq=${it.seq}`}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white active:scale-95"
            >
              Bayar sekarang
            </Link>
          ) : null}
        </div>
      </div>
    </li>
  );
}

function StatusBadge({ status }: { status: InstallmentStatus }) {
  if (status === "paid")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700 text-white px-2 py-0.5 text-[11px]">
        {checkIcon()} Lunas
      </span>
    );
  if (status === "overdue")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 text-rose-900 ring-1 ring-rose-300 px-2 py-0.5 text-[11px]">
        {clockIcon()} Terlambat
      </span>
    );
  if (status === "due")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-900 ring-1 ring-amber-300 px-2 py-0.5 text-[11px]">
        {clockIcon()} Jatuh Tempo
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-900/5 text-emerald-900 ring-1 ring-emerald-900/10 px-2 py-0.5 text-[11px]">
      {calendarIcon()} Mendatang
    </span>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="text-[12px] text-emerald-950">
      <span className="mb-1 block text-emerald-900/70">{label}</span>
      {children}
    </label>
  );
}

function EmptyState({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="rounded-2xl bg-white/80 ring-1 ring-emerald-900/10 backdrop-blur-sm p-6 text-center text-emerald-900">
      <div className="mx-auto mb-2 h-12 w-12 rounded-2xl bg-emerald-700 grid place-items-center text-white">
        {calendarIcon()}
      </div>
      <p className="font-semibold">{title}</p>
      <p className="text-[13px] text-emerald-900/70">{subtitle}</p>
    </div>
  );
}

/* ================= Icons ================= */

function IconChevronLeft(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}
function checkIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}
function clockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  );
}
function calendarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}
