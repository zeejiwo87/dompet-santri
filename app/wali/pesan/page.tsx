"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

// ================= Types =================

type Tone = "ramah" | "tegas" | "doa" | "peringatan";
type PlayMode = "sekali" | "per_transaksi" | "rentang_tanggal"; // sekali, setiap transaksi, atau dalam rentang tanggal
type MsgStatus = "scheduled" | "active" | "expired" | "used"; // used = sudah diperdengarkan (untuk mode sekali)

type ChildMessage = {
  id: string;
  text: string;
  tone: Tone;
  mode: PlayMode;
  startAt?: string; // ISO date
  endAt?: string; // ISO date
  createdAt: string; // ISO datetime
  status: MsgStatus;
  requireConfirm?: boolean; // kasir wajib konfirmasi "sudah dibacakan"
};

// ================= Mock Data =================
const MOCK: ChildMessage[] = [
  {
    id: "m1",
    text: "Assalamualaikum, ingat belanja secukupnya ya nak.",
    tone: "doa",
    mode: "per_transaksi",
    startAt: "2025-10-01",
    endAt: "2025-10-07",
    createdAt: "2025-10-01T08:15:00+07:00",
    status: "active",
    requireConfirm: true,
  },
  {
    id: "m2",
    text: "Hari ini hindari snack manis, ya.",
    tone: "peringatan",
    mode: "sekali",
    createdAt: "2025-10-02T07:55:00+07:00",
    status: "used",
    requireConfirm: true,
  },
  {
    id: "m3",
    text: "Jangan lupa beli isi ulang pulpen kalau habis.",
    tone: "ramah",
    mode: "rentang_tanggal",
    startAt: "2025-10-03",
    endAt: "2025-10-31",
    createdAt: "2025-10-03T06:30:00+07:00",
    status: "scheduled",
  },
];

// ================= Utils =================
const nowIso = () => new Date().toISOString();
const fmtDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" }) : "-";
const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("id-ID", { weekday: "long", day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });

// ================= Page =================
export default function PagePesanAnak() {
  const [messages, setMessages] = useState<ChildMessage[]>(MOCK);
  const [tab, setTab] = useState<"compose" | "active" | "history">("compose");

  const active = useMemo(() => messages.filter((m) => m.status === "active" || m.status === "scheduled"), [messages]);
  const history = useMemo(() => messages.filter((m) => m.status === "expired" || m.status === "used"), [messages]);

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
              <p className="text-[11px] text-emerald-800/70">Kasir akan membacakan</p>
              <h1 className="text-base font-bold text-emerald-950 truncate">Pesan untuk Anak</h1>
            </div>
          </div>
          <Segmented<"compose" | "active" | "history">
            value={tab}
            onChange={setTab}
            items={[
              { key: "compose", label: "Tulis" },
              { key: "active", label: "Aktif" },
              { key: "history", label: "Riwayat" },
            ]}
          />
        </header>

        {tab === "compose" ? (
          <ComposeBox onSubmit={(m) => setMessages((prev) => [{ ...m, id: cryptoId(), createdAt: nowIso() }, ...prev])} />
        ) : null}

        {tab === "active" ? (
          <section className="mt-3 px-1">
            {active.length === 0 ? (
              <EmptyState title="Belum ada pesan aktif" subtitle="Tulis pesan baru atau jadwalkan dalam rentang tanggal." />
            ) : (
              <ul className="space-y-3">
                {active.map((m) => (
                  <li key={m.id}>
                    <MessageCard m={m} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        {tab === "history" ? (
          <section className="mt-3 px-1">
            {history.length === 0 ? (
              <EmptyState title="Riwayat kosong" subtitle="Pesan yang sudah kadaluarsa atau sudah dibacakan akan tampil di sini." />
            ) : (
              <ul className="space-y-3">
                {history.map((m) => (
                  <li key={m.id}>
                    <MessageCard m={m} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        <div className="h-24" />
      </div>
    </main>
  );
}

// ================= Compose =================
function ComposeBox({ onSubmit }: { onSubmit: (m: ChildMessage) => void }) {
  const [text, setText] = useState("");
  const [tone, setTone] = useState<Tone>("ramah");
  const [mode, setMode] = useState<PlayMode>("sekali");
  const [startAt, setStartAt] = useState<string>("");
  const [endAt, setEndAt] = useState<string>("");
  const [requireConfirm, setRequireConfirm] = useState<boolean>(true);

  const limit = 140;
  const left = limit - text.length;
  const disabled = text.trim().length === 0 || left < 0 || (mode === "rentang_tanggal" && (!startAt || !endAt));

  const cashierPreview = useMemo(() => renderCashierPreview(text, tone), [text, tone]);

  const handleSubmit = () => {
    if (disabled) return;
    const msg: ChildMessage = {
      id: "temp",
      text: text.trim(),
      tone,
      mode,
      startAt: mode === "rentang_tanggal" ? startAt : undefined,
      endAt: mode === "rentang_tanggal" ? endAt : undefined,
      createdAt: nowIso(),
      status: mode === "sekali" ? "scheduled" : "active",
      requireConfirm,
    };
    onSubmit(msg);
    setText("");
    setStartAt("");
    setEndAt("");
    setMode("sekali");
    setTone("ramah");
  };

  return (
    <section className="mt-3 px-1">
      <div className="rounded-2xl bg-white/80 ring-1 ring-emerald-900/10 backdrop-blur-sm p-3 shadow">
        <h2 className="text-sm font-semibold text-emerald-950">Tulis Pesan</h2>

        {/* Text */}
        <div className="mt-2">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            maxLength={200}
            placeholder="Contoh: Assalamualaikum, jangan lupa beli kebutuhan sekolah dulu sebelum snack."
            className="w-full rounded-xl ring-1 ring-emerald-200 px-3 py-2 text-sm text-emerald-950 outline-none placeholder:text-emerald-900/50"
          />
          <div className={`mt-1 text-[11px] ${left < 0 ? "text-rose-600" : "text-emerald-900/70"}`}>{left} karakter tersisa (maks 140 untuk kasir)</div>
        </div>

        {/* Tone & Mode — versi rapi */}
        <div className="mt-3 space-y-3">
          {/* Gaya Pesan */}
          <div className="rounded-xl ring-1 ring-emerald-200 bg-white/70 backdrop-blur-sm p-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-emerald-900/70">Gaya Pesan</span>
              <Segmented<Tone>
                size="sm"
                value={tone}
                onChange={setTone}
                items={[
                  { key: "ramah", label: "Ramah" },
                  { key: "tegas", label: "Tegas" },
                  { key: "doa", label: "Doa" },
                  { key: "peringatan", label: "Peringatan" },
                ]}
              />
            </div>
          </div>

          {/* Kapan dibacakan */}
          <div className="rounded-xl ring-1 ring-emerald-200 bg-white/70 backdrop-blur-sm p-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-emerald-900/70">Kapan dibacakan?</span>
              <Segmented<PlayMode>
                size="sm"
                value={mode}
                onChange={setMode}
                items={[
                  { key: "sekali", label: "Sekali" },
                  { key: "per_transaksi", label: "Setiap Transaksi" },
                  { key: "rentang_tanggal", label: "Rentang Tanggal" },
                ]}
              />
            </div>

            {mode === "rentang_tanggal" ? (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Field label="Mulai">
                  <input
                    type="date"
                    value={startAt}
                    onChange={(e) => setStartAt(e.target.value)}
                    className="h-10 w-full rounded-lg ring-1 ring-emerald-200 px-2 text-sm outline-none"
                  />
                </Field>
                <Field label="Selesai">
                  <input
                    type="date"
                    value={endAt}
                    onChange={(e) => setEndAt(e.target.value)}
                    className="h-10 w-full rounded-lg ring-1 ring-emerald-200 px-2 text-sm outline-none"
                  />
                </Field>
              </div>
            ) : null}
          </div>

          {/* Konfirmasi Kasir */}
          <label className="flex items-center justify-between gap-2 rounded-xl ring-1 ring-emerald-200 bg-white/70 backdrop-blur-sm p-3 text-[12px] text-emerald-950">
            <span className="text-emerald-900/80">Kasir wajib tekan konfirmasi setelah membacakan</span>
            <input
              type="checkbox"
              checked={requireConfirm}
              onChange={(e) => setRequireConfirm(e.target.checked)}
              className="h-4 w-4 accent-emerald-700"
            />
          </label>
        </div>

        {/* Preview kasir */}
        <div className="mt-3">
          <p className="text-[11px] text-emerald-900/70">Pratinjau tampilan di kasir</p>
          <CashierPreview text={cashierPreview.text} tone={cashierPreview.tone} />
        </div>

        {/* Actions */}
        <div className="mt-3 flex gap-2">
          <button
            onClick={handleSubmit}
            disabled={disabled}
            className={`inline-flex items-center gap-2 rounded-lg px-3 h-9 text-sm text-white shadow ${
              disabled ? "bg-emerald-700/60" : "bg-emerald-700 hover:opacity-95"
            }`}
          >
            Kirim Pesan
          </button>
          <button
            onClick={() => {
              setText("");
              setMode("sekali");
              setTone("ramah");
              setStartAt("");
              setEndAt("");
            }}
            className="inline-flex items-center gap-2 rounded-lg ring-1 ring-emerald-200 px-3 h-9 text-sm text-emerald-900 hover:bg-emerald-50"
          >
            Reset
          </button>
        </div>
      </div>
    </section>
  );
}

// ================= Cards =================
function MessageCard({ m }: { m: ChildMessage }) {
  return (
    <article className="rounded-2xl bg-white/80 ring-1 ring-emerald-900/10 backdrop-blur-sm p-3 shadow">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <StatusBadge status={m.status} />
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-900/5 ring-1 ring-emerald-900/10 px-2 py-0.5 text-[11px] text-emerald-900">
              {toneIcon(m.tone)} {m.tone}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-900/5 ring-1 ring-emerald-900/10 px-2 py-0.5 text-[11px] text-emerald-900">
              {modeIcon(m.mode)} {labelMode(m.mode)}
            </span>
          </div>
          <p className="mt-1 text-sm font-medium text-emerald-950 whitespace-pre-line">{m.text}</p>
          <p className="mt-1 text-[11px] text-emerald-900/70">Dibuat: {fmtDateTime(m.createdAt)}</p>
          {m.startAt || m.endAt ? (
            <p className="text-[11px] text-emerald-900/70">
              Berlaku: {fmtDate(m.startAt)} — {fmtDate(m.endAt)}
            </p>
          ) : null}
          {m.requireConfirm ? <p className="mt-1 text-[11px] text-emerald-900/80">Kasir wajib konfirmasi pembacaan.</p> : null}
        </div>
      </div>
    </article>
  );
}

function CashierPreview({ text, tone }: { text: string; tone: Tone }) {
  return (
    <div className="mt-1 rounded-2xl bg-emerald-900/5 ring-1 ring-emerald-900/10 p-3">
      <div className="flex items-center gap-2">
        <div className="h-9 w-9 grid place-items-center rounded-xl bg-emerald-700 text-white">{speakerIcon()}</div>
        <div className="min-w-0">
          <p className="text-[12px] text-emerald-900/70">Pratinjau Kasir</p>
          <p className="text-sm font-semibold text-emerald-950 truncate">{toneLabel(tone)} • Maks 140 karakter</p>
        </div>
      </div>
      <p className="mt-2 text-sm text-emerald-950 whitespace-pre-line">{text || "(Pesan akan tampil di sini)"}</p>
    </div>
  );
}

// ================= Small UI =================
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="text-[12px] text-emerald-950">
      <span className="mb-1 block text-emerald-900/70">{label}</span>
      {children}
    </label>
  );
}

function StatusBadge({ status }: { status: MsgStatus }) {
  if (status === "active")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700 text-white px-2 py-0.5 text-[11px]">
        {checkIcon()} Aktif
      </span>
    );
  if (status === "scheduled")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-900 ring-1 ring-amber-300 px-2 py-0.5 text-[11px]">
        {clockIcon()} Terjadwal
      </span>
    );
  if (status === "used")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 text-sky-900 ring-1 ring-sky-300 px-2 py-0.5 text-[11px]">
        {speakerIcon()} Sudah Dibacakan
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 text-rose-900 ring-1 ring-rose-300 px-2 py-0.5 text-[11px]">
      {xIcon()} Kadaluarsa
    </span>
  );
}

function EmptyState({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="rounded-2xl bg-white/80 ring-1 ring-emerald-900/10 backdrop-blur-sm p-6 text-center text-emerald-900">
      <div className="mx-auto mb-2 h-12 w-12 rounded-2xl bg-emerald-700 grid place-items-center text-white">{speakerIcon()}</div>
      <p className="font-semibold">{title}</p>
      <p className="text-[13px] text-emerald-900/70">{subtitle}</p>
    </div>
  );
}

// ================= Icons =================
function checkIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}
function xIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}
function clockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  );
}
function speakerIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5l-4 4H3v6h4l4 4V5z" />
      <path d="M15 9a4 4 0 010 6" />
      <path d="M19 7a8 8 0 010 10" />
    </svg>
  );
}
function toneIcon(t: Tone) {
  return t === "doa" ? prayerIcon() : t === "peringatan" ? warningIcon() : t === "tegas" ? shieldIcon() : smileIcon();
}
function modeIcon(m: PlayMode) {
  return m === "sekali" ? oneIcon() : m === "per_transaksi" ? repeatIcon() : calendarIcon();
}
function toneLabel(t: Tone) {
  return t === "doa" ? "Doa" : t === "peringatan" ? "Peringatan" : t === "tegas" ? "Tegas" : "Ramah";
}
function labelMode(m: PlayMode) {
  return m === "sekali" ? "Sekali" : m === "per_transaksi" ? "Setiap Transaksi" : "Rentang Tanggal";
}
function smileIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 14s1.5 2 4 2 4-2 4-2" />
      <path d="M9 9h.01M15 9h.01" />
    </svg>
  );
}
function shieldIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l7 4v6c0 5-3 8-7 10-4-2-7-5-7-10V6l7-4z" />
    </svg>
  );
}
function warningIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}
function prayerIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v7" />
      <path d="M5 10a7 7 0 0014 0" />
    </svg>
  );
}
function oneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
      <path d="M12 4a1 1 0 011 1v14a1 1 0 11-2 0V5a1 1 0 011-1z" />
    </svg>
  );
}
function repeatIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <polyline points="17 1 21 5 17 9" />
      <path d="M3 11V9a4 4 0 014-4h14" />
      <polyline points="7 23 3 19 7 15" />
      <path d="M21 13v2a4 4 0 01-4 4H3" />
    </svg>
  );
}
function calendarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function renderCashierPreview(text: string, tone: Tone) {
  const clean = text.trim().slice(0, 140);
  return { text: clean, tone };
}

function cryptoId() {
  return Math.random().toString(36).slice(2, 10);
}
