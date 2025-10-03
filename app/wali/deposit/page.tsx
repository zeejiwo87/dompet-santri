"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { ComponentType, SVGProps } from "react";


/** ===== Types ===== */
type Method = "qris" | "va" | "transfer";
type Bank = "BCA" | "BRI" | "MANDIRI";
type Wallet = { id: string; name: string; meta: string; avatar?: string };

/** ===== Page ===== */
export default function DepositPage() {
  /** State */
  const [amount, setAmount] = useState<number>(0);
  const [method, setMethod] = useState<Method>("qris");
  const [bank, setBank] = useState<Bank>("BCA");
  const [note, setNote] = useState<string>("");

  // Data santri (chips selector)
  const wallets = useMemo<Wallet[]>(
    () => [
      { id: "syifa", name: "Syifa Aulia", meta: "Kelas 7" },
      { id: "farhan", name: "Farhan Rizky", meta: "Kelas 9" },
      { id: "alif", name: "Alif Hidayat", meta: "Kelas 5" },
      { id: "naya", name: "Anaya Putri", meta: "Kelas 6" },
      { id: "mika", name: "Mika Fadlan", meta: "Kelas 8" },
    ],
    []
  );
  const [wallet, setWallet] = useState<Wallet>(wallets[0]!);
  const [search, setSearch] = useState("");

  const filteredWallets = useMemo(() => {
    const t = search.trim().toLowerCase();
    if (!t) return wallets;
    return wallets.filter((w) => (w.name + " " + w.meta).toLowerCase().includes(t));
  }, [search, wallets]);

  const presets = [25_000, 50_000, 100_000, 150_000, 200_000, 250_000] as const;
  const isValid = amount >= 10_000;

  // VA mock
  const vaNumber = useMemo(() => {
    const prefixes: Record<Bank, string> = { BCA: "3901", BRI: "2627", MANDIRI: "89508" };
    const base = `${prefixes[bank]}1234567890`;
    return base.slice(0, 16);
  }, [bank]);

  /** Utils */
  const formatIDR = (v: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(v);

  function parseAndClamp(input: string) {
    const n = Number(String(input).replace(/[^0-9]/g, ""));
    if (Number.isNaN(n)) return 0;
    return Math.min(n, 100_000_000);
  }
  function addAmount(v: number) {
    setAmount((prev) => Math.min(prev + v, 100_000_000));
  }
  function clearAmount() {
    setAmount(0);
  }

  // Fokus ke nominal saat masuk
  const amountRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    amountRef.current?.focus();
  }, []);

  // Review Sheet (in-flow, bukan sticky)
  const [showReview, setShowReview] = useState(false);

  return (
    <main className="min-h-dvh w-full bg-[radial-gradient(90%_60%_at_50%_-10%,#d1fae59e,transparent_60%),linear-gradient(#f7fffade,#ffffff)] text-gray-900">
      <div className="mx-auto max-w-[430px] px-3">
        <div className="pt-[env(safe-area-inset-top)]" />

        {/* ===== App Bar ===== */}
        <header className="flex items-center justify-between py-3">
          <div className="flex items-center gap-2">
            <Link
              href="/wali"
              aria-label="Kembali"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-emerald-200 bg-white text-emerald-700 shadow-sm hover:bg-emerald-50 active:scale-95"
            >
              <IconChevronLeft className="h-5 w-5" />
            </Link>
            <div className="min-w-0">
              <h1 className="text-base font-bold tracking-tight">Deposit</h1>
              <p className="text-[12px] text-gray-600">Top up saldo dompet</p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-[11px] text-emerald-800">
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500 before:absolute before:inset-0 before:animate-ping before:rounded-full before:bg-emerald-400/70" />
            Mobile
          </span>
        </header>

        {/* ===== Amount Card ===== */}
        <section className="relative">
          {/* soft glow */}
          <div className="pointer-events-none absolute -top-10 -right-8 h-32 w-32 rounded-full bg-emerald-200/60 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-emerald-100/70 blur-3xl" />

          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 140, damping: 18 }}
            className="relative overflow-hidden rounded-3xl border border-emerald-200 bg-white p-4 shadow-[0_10px_40px_-18px_rgba(16,185,129,0.35)]"
          >
            {/* breathing border */}
            <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-emerald-500/0 [animation:glow_3s_ease-in-out_infinite]">
              <style jsx>{`
                @keyframes glow {
                  0% {
                    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.0);
                  }
                  50% {
                    box-shadow: 0 0 0 6px rgba(16, 185, 129, 0.06);
                  }
                  100% {
                    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.0);
                  }
                }
              `}</style>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-[12px] text-gray-600">Jumlah Deposit</p>
                <div className="mt-1 text-3xl font-extrabold tracking-tight">{formatIDR(amount)}</div>
              </div>
              <button
                type="button"
                onClick={clearAmount}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[12px] text-emerald-700 hover:bg-emerald-100 active:scale-95"
              >
                <IconRotateCw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>

            {/* input + quick add */}
            <div className="mt-4 flex items-center gap-2">
              <div className="flex-1 rounded-2xl bg-white ring-1 ring-inset ring-emerald-200 focus-within:ring-emerald-600">
                <label htmlFor="amount" className="sr-only">
                  Nominal
                </label>
                <input
                  ref={amountRef}
                  id="amount"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={amount.toLocaleString("id-ID")}
                  onChange={(e) => setAmount(parseAndClamp(e.target.value))}
                  placeholder="Masukkan nominal (min 10.000)"
                  className="w-full rounded-2xl bg-transparent px-4 py-3 text-base tracking-wide placeholder:text-gray-400 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => addAmount(10_000)}
                  className="rounded-xl bg-emerald-600 px-3 py-2 text-[12px] font-semibold text-white shadow-sm active:scale-95"
                >
                  +10K
                </button>
                <button
                  type="button"
                  onClick={() => addAmount(50_000)}
                  className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12px] font-semibold text-emerald-700 active:scale-95"
                >
                  +50K
                </button>
              </div>
            </div>

            {/* presets */}
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {presets.map((p) => {
                const active = amount === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setAmount(p)}
                    className={`shrink-0 rounded-xl px-3 py-2 text-sm ring-1 ring-inset transition ${
                      active
                        ? "bg-emerald-600 text-white ring-emerald-600"
                        : "bg-white text-gray-900 ring-emerald-200 hover:bg-emerald-50"
                    }`}
                  >
                    {formatIDR(p)}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </section>

        {/* ===== Wallet Selector (chips) ===== */}
        <section className="mt-4">
          <div className="rounded-3xl border border-emerald-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] text-gray-600">Pilih Dompet Santri</p>
              <div className="relative">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama/kelas…"
                  className="w-[170px] rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-[12px] placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                />
                <span className="pointer-events-none absolute right-2 top-1.5 text-emerald-700">
                  <IconSearch className="h-4 w-4" />
                </span>
              </div>
            </div>

            <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <AnimatePresence initial={false}>
                {filteredWallets.map((w) => {
                  const active = w.id === wallet.id;
                  const initials = w.name
                    .split(" ")
                    .map((s) => s[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <motion.button
                      key={w.id}
                      type="button"
                      onClick={() => setWallet(w)}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      whileTap={{ scale: 0.97 }}
                      className={`relative shrink-0 rounded-2xl px-3 py-2 ring-1 ring-inset transition ${
                        active
                          ? "bg-emerald-600 text-white ring-emerald-600"
                          : "bg-emerald-50 text-gray-900 ring-emerald-200 hover:bg-emerald-100"
                      }`}
                      aria-pressed={active}
                    >
                      <div className="flex items-center gap-2">
                        <span className="grid h-8 w-8 place-items-center rounded-full bg-white/85 text-emerald-700 ring-1 ring-emerald-200">
                          {initials}
                        </span>
                        <div className="text-left">
                          <div className="text-sm font-semibold leading-tight">{w.name}</div>
                          <div className={`text-[11px] leading-tight ${active ? "text-emerald-50/90" : "text-gray-600"}`}>
                            {w.meta}
                          </div>
                        </div>
                      </div>
                      {active && (
                        <motion.span
                          layoutId="halo"
                          className="pointer-events-none absolute inset-0 -z-10 rounded-2xl shadow-[0_10px_26px_-10px_rgba(16,185,129,0.9)]"
                        />
                      )}
                    </motion.button>
                  );
                })}
              </AnimatePresence>
              {filteredWallets.length === 0 && <span className="text-[12px] text-gray-500">Tidak ada hasil</span>}
            </div>
          </div>
        </section>

        {/* ===== Metode & Panels ===== */}
        <section className="mt-4 space-y-4">
          <div className="rounded-3xl border border-emerald-200 bg-white p-3 shadow-sm">
            {/* tabs */}
            <div className="grid grid-cols-3 gap-2">
             {(
  [
    { key: "qris", label: "QRIS", icon: IconQris },
    { key: "va", label: "Virtual Acc", icon: IconNumbers },
    { key: "transfer", label: "Transfer", icon: IconBank },
  ] as { key: Method; label: string; icon: ComponentType<SVGProps<SVGSVGElement>> }[]
).map((m) => {
  const active = method === m.key;
  const Icon = m.icon;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setMethod(m.key)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium ring-1 ring-inset transition ${
                      active
                        ? "bg-emerald-600 text-white ring-emerald-600"
                        : "bg-emerald-50 text-gray-900 ring-emerald-200 hover:bg-emerald-100"
                    }`}
                    aria-pressed={active}
                  >
                    <Icon className="h-4 w-4" />
                    {m.label}
                  </button>
                );
              })}
            </div>

            {/* panel */}
            <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
              <AnimatePresence mode="wait">
                {method === "qris" && (
                  <motion.div key="qris" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}>
                    <QRISPanel />
                  </motion.div>
                )}
                {method === "va" && (
                  <motion.div key="va" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}>
                    <VAPanel bank={bank} setBank={setBank} vaNumber={vaNumber} />
                  </motion.div>
                )}
                {method === "transfer" && (
                  <motion.div
                    key="transfer"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                  >
                    <TransferPanel />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Catatan */}
          <div className="rounded-3xl border border-emerald-200 bg-white p-4 shadow-sm">
            <label htmlFor="note" className="text-[12px] text-gray-700">
              Catatan untuk kasir (opsional)
            </label>
            <textarea
              id="note"
              rows={2}
              maxLength={140}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Misal: untuk kebutuhan buku & ATK"
              className="mt-1 w-full resize-none rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-inset ring-emerald-200 placeholder:text-gray-400 focus:outline-none focus:ring-emerald-600"
            />
            <div className="mt-1 text-right text-[11px] text-gray-600">{note.length}/140</div>
          </div>

          {/* Ringkasan + Aksi (ikut scroll) */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 160, damping: 18 }}
            className="rounded-3xl border border-emerald-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-emerald-950">Ringkasan</h3>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] ${
                  isValid
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border border-rose-200 bg-rose-50 text-rose-700"
                }`}
                aria-live="polite"
              >
                {isValid ? (
                  <>
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Siap bayar
                  </>
                ) : (
                  <>
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500" /> Min. Rp10.000
                  </>
                )}
              </span>
            </div>

            <div className="mt-2 space-y-1.5 text-sm">
              <Row k="Dompet" v={`${wallet.name} • ${wallet.meta}`} />
              <Row k="Metode" v={method === "qris" ? "QRIS" : method === "va" ? `VA ${bank}` : "Transfer Manual"} />
              <Row k="Nominal" v={formatIDR(amount)} />
              {note && <Row k="Catatan" v={note} />}
              {method === "va" && <Row k="No. VA" v={vaNumber} mono />}
            </div>

            <div className="mt-3 flex items-center justify-between">
              <p className="text-[11px] text-gray-600">Biaya admin mengikuti penyedia pembayaran.</p>
              <button
                type="button"
                disabled={!isValid}
                onClick={() => setShowReview(true)}
                className={`rounded-xl px-5 py-3 text-sm font-semibold transition active:scale-95 ${
                  isValid ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-400 border border-emerald-200"
                }`}
              >
                Lanjutkan
              </button>
            </div>
          </motion.div>
        </section>

        {/* ===== Review (in-flow sheet) ===== */}
        <AnimatePresence>
          {showReview && (
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="mt-4 overflow-hidden rounded-3xl border border-emerald-300/60 bg-gradient-to-b from-white to-emerald-50 p-4 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold">Review Pembayaran</h4>
                <button
                  onClick={() => setShowReview(false)}
                  className="rounded-full border border-emerald-200 bg-white p-1 text-emerald-700"
                  aria-label="Tutup review"
                >
                  <IconX className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-2 space-y-1.5 text-sm">
                <Row k="Dompet" v={`${wallet.name} • ${wallet.meta}`} />
                <Row k="Metode" v={method === "qris" ? "QRIS" : method === "va" ? `VA ${bank}` : "Transfer Manual"} />
                <Row k="Nominal" v={formatIDR(amount)} />
                {method === "va" && <Row k="No. VA" v={vaNumber} mono />}
                {note && <Row k="Catatan" v={note} />}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  onClick={() => setShowReview(false)}
                  className="rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-medium text-emerald-700 active:scale-95"
                >
                  Ubah
                </button>
                <Link
                  href="/wali/riwayat"
                  className="grid place-items-center rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white active:scale-95"
                >
                  Konfirmasi
                </Link>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        <div className="h-8" />
      </div>
    </main>
  );
}

/** ===== Sub Panels ===== */
function QRISPanel() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-[12px] text-gray-700">Pembayaran instan via QRIS</p>
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-[11px] text-emerald-800">
          <IconSparkles className="h-3.5 w-3.5" />
          Rekomendasi
        </span>
      </div>

      <div className="grid grid-cols-[120px_1fr] gap-3">
        <div className="grid place-items-center rounded-xl border border-emerald-200 bg-white p-2">
          {/* QR placeholder (checkerboard) */}
          <div className="h-[100px] w-[100px] bg-[linear-gradient(45deg,#111_25%,transparent_25%),linear-gradient(-45deg,#111_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#111_75%),linear-gradient(-45deg,transparent_75%,#111_75%)] bg-[length:10px_10px] bg-[position:0_0,0_5px,5px_-5px,-5px_0]" />
        </div>
        <div className="space-y-1.5">
          <p className="text-sm font-semibold">QRIS Dinamis</p>
          <p className="text-[12px] text-gray-700">Scan pakai aplikasi bank/e-wallet Anda. Kode berlaku 5 menit.</p>
          <ul className="mt-1 flex flex-wrap gap-1 text-[11px] text-gray-700">
            {["Gopay", "OVO", "DANA", "ShopeePay", "m-Banking"].map((n) => (
              <li key={n} className="rounded border border-emerald-200 bg-white px-2 py-0.5">
                {n}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function VAPanel({ bank, setBank, vaNumber }: { bank: Bank; setBank: (b: Bank) => void; vaNumber: string }) {
  return (
    <div className="space-y-3">
      <p className="text-[12px] text-gray-700">Bayar via Virtual Account bank</p>
      <div className="grid grid-cols-1 gap-2">
        <label className="text-[12px] text-gray-700">Pilih Bank</label>
        <div className="grid grid-cols-3 gap-2">
          {(["BCA", "BRI", "MANDIRI"] as Bank[]).map((b) => {
            const active = bank === b;
            return (
              <button
                key={b}
                type="button"
                onClick={() => setBank(b)}
                className={`rounded-xl px-3 py-2 text-sm ring-1 ring-inset transition ${
                  active
                    ? "bg-emerald-600 text-white ring-emerald-600"
                    : "bg-white text-gray-900 ring-emerald-200 hover:bg-emerald-50"
                }`}
                aria-pressed={active}
              >
                {b}
              </button>
            );
          })}
        </div>

        <div className="mt-2 rounded-xl bg-white p-3 text-sm ring-1 ring-emerald-200">
          <p className="text-[12px] text-gray-600">Nomor VA</p>
          <div className="mt-0.5 select-all font-mono text-lg tracking-widest">{vaNumber}</div>
          <p className="mt-1 text-[12px] text-gray-600">Atas Nama: Pondok Pesantren</p>
        </div>
      </div>
    </div>
  );
}

function TransferPanel() {
  return (
    <div className="space-y-3">
      <p className="text-[12px] text-gray-700">Transfer manual ke rekening di bawah, lalu unggah bukti di halaman Riwayat.</p>
      <div className="rounded-xl bg-white p-3 ring-1 ring-emerald-200">
        <div className="text-sm font-semibold">Bank Syariah Indonesia (BSI)</div>
        <div className="mt-0.5 font-mono text-sm tracking-widest">777 5511 0099</div>
        <div className="text-[12px] text-gray-600">a.n. Pondok Pesantren</div>
      </div>
      <p className="text-[11px] text-gray-600">Verifikasi manual ≤ 1×24 jam kerja.</p>
    </div>
  );
}

/** ===== Small Utils ===== */
function Row({ k, v, mono = false }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-gray-600">{k}</span>
      <span className={`truncate ${mono ? "font-mono tracking-widest" : "font-medium"}`}>{v}</span>
    </div>
  );
}

/** ===== Icons (inline SVG, no deps) ===== */
function IconChevronLeft(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}
function IconRotateCw(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M21 12a9 9 0 1 1-3-6.7" />
      <path d="M21 3v6h-6" />
    </svg>
  );
}
function IconSearch(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-3.5-3.5" />
    </svg>
  );
}
function IconQris(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h7v7h-7z" />
    </svg>
  );
}
function IconNumbers(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}
function IconBank(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M3 10l9-6 9 6" />
      <path d="M9 22V12h6v10" />
      <path d="M3 22h18" />
    </svg>
  );
}
function IconSparkles(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M5 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5z" transform="translate(7 2) scale(.5)" />
      <path d="M12 3l1.5 3 3 1.5-3 1.5L12 12l-1.5-3L7.5 8.5 9 7 10.5 4z" />
    </svg>
  );
}
function IconX(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M18 6 6 18" />
      <path d="M6 6l12 12" />
    </svg>
  );
}
