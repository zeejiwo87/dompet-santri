// app/kasir/page.tsx
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

// ===== Helpers =====
const formatIDR = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(
    isFinite(n) ? n : 0
  );

const todayIsWednesday = () => new Date().getDay() === 3; // 0=Sun, 3=Wed

// ===== Types =====
type CartItem = { id: string; name: string; qty: number; price: number };

type Step =
  | "idle"
  | "fingerprint_scanned"
  | "awaiting_approval"
  | "approved"
  | "receipt_ready";

// Simulasi database santri yang terhubung ke alat sidik jari
const MOCK_STUDENTS = [
  { id: "S-001", name: "Syifa Aulia", kelas: "7A", balance: 750000 },
  { id: "S-002", name: "Ahmad Zidan", kelas: "8B", balance: 420000 },
  { id: "S-003", name: "Nabila Putri", kelas: "9C", balance: 980000 },
];

export default function KasirHome() {
  // === Lihat Saldo Santri (scan dulu, data muncul otomatis) ===
  const [fpVerified, setFpVerified] = useState(false);
  const [student, setStudent] = useState<null | { id: string; name: string; kelas: string; balance: number }>(null);

  // === Ringkasan Koperasi ===
  const coopSales = 350000; // mock (konstan agar tidak ada unused setter)
  const coopDeposits = 150000; // mock
  const coopNet = useMemo(() => coopSales - coopDeposits, [coopSales, coopDeposits]);
  const coopOpening = 1000000; // mock saldo awal kas koperasi (contoh)
  const coopClosing = useMemo(() => coopOpening + coopNet, [coopOpening, coopNet]);

  // === Penarikan Koperasi (Rabu-only) ===
  const [withdrawAmount, setWithdrawAmount] = useState<number>(0);
  const isWed = todayIsWednesday();

  // === Transaksi Belanja Santri ===
  const [cart, setCart] = useState<CartItem[]>([]);
  const [name, setName] = useState("");
  const [qty, setQty] = useState<number>(1);
  const [price, setPrice] = useState<number>(0);
  const [flow, setFlow] = useState<Step>("idle");
  const [parentMessage, setParentMessage] = useState("");
  const subtotal = useMemo(() => cart.reduce((s, it) => s + it.qty * it.price, 0), [cart]);

  // ===== Mock handlers =====
  function handleFingerprintScan() {
    // Simulasi hasil dari device sidik jari → mapping ke data santri
    // Di implementasi nyata: panggil SDK/device, dapatkan template/ID, lalu fetch ke server
    const matched = MOCK_STUDENTS[Math.floor(Math.random() * MOCK_STUDENTS.length)];
    setStudent(matched);
    setFpVerified(true);
  }

  function handleAddItem() {
    if (!name.trim() || qty <= 0 || price <= 0) return;
    setCart((prev) => [
      ...prev,
      { id: Math.random().toString(36).slice(2), name: name.trim(), qty, price },
    ]);
    setName("");
    setQty(1);
    setPrice(0);
  }

  function handleRemoveItem(id: string) {
    setCart((prev) => prev.filter((x) => x.id !== id));
  }

  function handleStudentVerifyForPurchase() {
    if (!fpVerified || !student) {
      alert("Scan sidik jari santri terlebih dahulu");
      return;
    }
    if (cart.length === 0) {
      alert("Keranjang belanja kosong");
      return;
    }
    setFlow("fingerprint_scanned");
  }

  function requestFinalApproval() {
    if (flow !== "fingerprint_scanned") return;
    setFlow("awaiting_approval");
    // Simulasi notifikasi ke kasir (di sistem nyata: push/queue)
    setTimeout(() => {
      setFlow("approved");
    }, 800);
  }

  function finalizeAndCharge() {
    if (flow !== "approved") return;
    if (!student) return;
    if (subtotal > student.balance) {
      alert("Saldo santri tidak cukup");
      return;
    }
    setStudent({ ...student, balance: student.balance - subtotal });
    setFlow("receipt_ready");

    // Bacakan pesan wali (jika ada) via Web Speech API
    if (parentMessage && typeof window !== "undefined" && "speechSynthesis" in window) {
      const u = new SpeechSynthesisUtterance(parentMessage);
      u.lang = "id-ID";
      window.speechSynthesis.speak(u);
    }
  }

  function printOrSendReceipt() {
    // Di implementasi nyata: generate PDF/print & kirim via WA/email
    window.print();
  }

  function handleWithdraw() {
    if (!isWed) return;
    if (withdrawAmount <= 0) return;
    alert(`Penarikan ${formatIDR(withdrawAmount)} diajukan. (Hanya Rabu)`);
    setWithdrawAmount(0);
  }

  // === DUMMY DATA untuk contoh cepat ===
  function loadDummyCart() {
    setCart([
      { id: "c1", name: "Roti Coklat", qty: 1, price: 8000 },
      { id: "c2", name: "Susu UHT", qty: 2, price: 6000 },
      { id: "c3", name: "Pulpen", qty: 1, price: 3000 },
    ]);
    if (!parentMessage) setParentMessage("Jangan lupa adab saat belanja ya 💚");
  }

  return (
    <main className="min-h-dvh w-full bg-transparent">
      <div className="mx-auto max-w-[430px] px-3">
        <div className="pt-[env(safe-area-inset-top)]" />

        {/* App bar */}
        <header className="px-1 py-3 flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center h-9 w-9 rounded-full border border-emerald-200 bg-white/80 backdrop-blur text-emerald-700 hover:bg-emerald-50 active:scale-95"
            aria-label="Kembali ke beranda"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </Link>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-gray-900 truncate">Kasir Koperasi</h1>
            <p className="text-xs text-gray-600">Setelah Login</p>
          </div>
          <div className="ml-auto text-[11px] rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-1">
            Penarikan hanya Rabu
          </div>
        </header>

        {/* Section: Lihat Saldo Santri (scan dulu) */}
        <section className="px-1 mt-2">
          <div className="rounded-2xl bg-white/80 border border-emerald-200 p-4 shadow-lg backdrop-blur">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-gray-900">Lihat Saldo Santri</h2>
              <Link href="#transaksi" className="text-xs text-emerald-700 underline">Ke Transaksi</Link>
            </div>

            {/* Hanya tombol scan, tanpa input NIS */}
            <div className="mt-3 grid grid-cols-1">
              <button
                onClick={handleFingerprintScan}
                className="h-11 rounded-xl bg-emerald-500 text-white text-sm font-semibold hover:bg-emerald-600 active:bg-emerald-700"
              >
                Scan Sidik Jari Santri
              </button>
            </div>

            {fpVerified && student && (
              <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <div className="text-sm text-gray-800">
                  <div className="font-semibold text-gray-900">{student.name} <span className="ml-2 text-[11px] font-normal text-gray-600">({student.kelas})</span></div>
                  <div className="mt-1">ID: <span className="font-mono text-gray-900">{student.id}</span></div>
                  <div className="mt-1">Saldo: <span className="font-bold">{formatIDR(student.balance)}</span></div>
                  <div className="mt-1 text-[12px] text-gray-600">Verifikasi: Sidik jari terkonfirmasi ✅</div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Section: Cek Saldo Koperasi */}
        <section className="px-1 mt-3">
          <div className="rounded-2xl bg-white/80 border border-emerald-200 p-4 shadow-lg backdrop-blur">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-gray-900">Cek Saldo Koperasi (Harian)</h2>
              <button
                onClick={() => alert('Refresh ringkasan (mock)')}
                className="text-xs rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-700 hover:bg-emerald-100"
              >
                Refresh
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <div className="text-gray-600">Saldo Awal</div>
                <div className="font-bold text-gray-900">{formatIDR(coopOpening)}</div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <div className="text-gray-600">Penjualan (Masuk)</div>
                <div className="font-bold text-gray-900">{formatIDR(coopSales)}</div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <div className="text-gray-600">Setoran ke Bank (Keluar)</div>
                <div className="font-bold text-gray-900">{formatIDR(coopDeposits)}</div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <div className="text-gray-600">Liring Harian (Net)</div>
                <div className={`font-bold ${coopNet >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>{formatIDR(coopNet)}</div>
              </div>
              <div className="col-span-2 rounded-xl border border-emerald-200 bg-white p-3">
                <div className="flex items-center justify-between">
                  <div className="text-gray-600">Saldo Akhir (Kas di Tangan)</div>
                  <div className="text-base font-bold text-gray-900">{formatIDR(coopClosing)}</div>
                </div>
              </div>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                onClick={() => window.print()}
                className="h-10 rounded-xl bg-white border border-emerald-200 px-3 text-sm font-medium text-gray-800 hover:bg-emerald-50"
              >
                Cetak Ringkasan
              </button>
              <button
                onClick={() => alert('Ekspor CSV dikirim (mock)')}
                className="h-10 rounded-xl bg-emerald-500 px-3 text-sm font-semibold text-white hover:bg-emerald-600"
              >
                Ekspor CSV
              </button>
            </div>
          </div>
        </section>

        {/* Section: Penarikan Koperasi (Rabu) */}
        <section className="px-1 mt-3">
          <div className="rounded-2xl bg-white/80 border border-emerald-200 p-4 shadow-lg backdrop-blur">
            <h2 className="text-base font-semibold text-gray-900">Penarikan Koperasi</h2>
            <p className="mt-1 text-[13px] text-gray-700">
              Penarikan hanya dapat dilakukan pada <strong>Hari Rabu</strong> (kulakan hari Kamis).
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2 items-center">
              <input
                type="number"
                min={0}
                className="col-span-2 h-11 rounded-xl border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 placeholder:text-black text-gray-900"
                placeholder="Nominal penarikan"
                value={withdrawAmount || ""}
                onChange={(e) => setWithdrawAmount(Number(e.target.value))}
              />
              <button
                disabled={!isWed || withdrawAmount <= 0}
                onClick={handleWithdraw}
                className={`h-11 rounded-xl text-sm font-semibold text-white ${
                  isWed && withdrawAmount > 0 ? "bg-emerald-500 hover:bg-emerald-600" : "bg-gray-300"
                }`}
              >
                Tarik
              </button>
            </div>
            {!isWed && (
              <div className="mt-2 text-[12px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2">
                Hari ini bukan Rabu. Fitur dinonaktifkan.
              </div>
            )}
          </div>
        </section>

        {/* Section: Transaksi Belanja Santri */}
        <section id="transaksi" className="px-1 mt-3">
          <div className="rounded-2xl bg-white/80 border border-emerald-200 p-4 shadow-lg backdrop-blur">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-gray-900">Transaksi Belanja Santri</h2>
              <button
                onClick={loadDummyCart}
                className="text-xs rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-700 hover:bg-emerald-100"
                title="Muat contoh item ke keranjang"
              >
                Muat Contoh
              </button>
            </div>

            {/* Info santri yang sudah discan */}
            {student ? (
              <div className="mt-2 rounded-xl border border-emerald-200 bg-white p-3">
                <div className="text-[13px] text-gray-700 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-gray-900">{student.name}</div>
                    <div className="text-[12px]">ID: <span className="font-mono">{student.id}</span> · Kelas {student.kelas}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[12px] text-gray-600">Saldo</div>
                    <div className="text-sm font-bold">{formatIDR(student.balance)}</div>
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-[13px] text-amber-700">Belum ada santri yang discan.</p>
            )}

            {/* Input item */}
            <div className="mt-3 grid grid-cols-6 gap-2">
              <input
                className="col-span-3 h-10 rounded-xl border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                placeholder="Nama barang"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <input
                type="number"
                min={1}
                className="col-span-1 h-10 rounded-xl border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                placeholder="Qty"
                value={qty || ""}
                onChange={(e) => setQty(Number(e.target.value))}
              />
              <input
                type="number"
                min={0}
                className="col-span-2 h-10 rounded-xl border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                placeholder="Harga (Rp)"
                value={price || ""}
                onChange={(e) => setPrice(Number(e.target.value))}
              />
              <button
                onClick={handleAddItem}
                className="col-span-6 h-10 rounded-xl bg-emerald-500 text-white text-sm font-semibold hover:bg-emerald-600 active:bg-emerald-700"
              >
                Tambah ke Keranjang
              </button>
            </div>

            {/* List items */}
            {cart.length > 0 ? (
              <div className="mt-3 divide-y divide-emerald-100 border border-emerald-200 rounded-xl overflow-hidden">
                {cart.map((it) => (
                  <div key={it.id} className="flex items-center justify-between px-3 py-2 bg-white/70">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{it.name}</div>
                      <div className="text-[12px] text-gray-600">{it.qty} × {formatIDR(it.price)}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-sm font-semibold text-gray-900">{formatIDR(it.qty * it.price)}</div>
                      <button
                        onClick={() => handleRemoveItem(it.id)}
                        className="text-[12px] rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-red-700"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-gray-600">Belum ada item.</p>
            )}

            {/* Parent message */}
            <div className="mt-3">
              <label className="text-sm font-medium text-gray-900">Pesan dari Wali (opsional)</label>
              <textarea
                className="mt-1 w-full min-h-[72px] rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                placeholder="Contoh: Jangan lupa adab saat belanja ya 💚"
                value={parentMessage}
                onChange={(e) => setParentMessage(e.target.value)}
              />
              <p className="mt-1 text-[12px] text-gray-600">Pesan akan <strong>dibacakan</strong> saat pembayaran.</p>
            </div>

            {/* Totals */}
            <div className="mt-3 flex items-center justify-between">
              <div className="text-sm text-gray-600">Subtotal</div>
              <div className="text-base font-bold text-gray-900">{formatIDR(subtotal)}</div>
            </div>

            {/* Flow controls */}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                onClick={handleStudentVerifyForPurchase}
                className={`h-11 rounded-xl text-sm font-semibold text-white ${
                  cart.length > 0 && fpVerified && student ? "bg-emerald-500 hover:bg-emerald-600" : "bg-gray-300"
                }`}
              >
                Scan Ulang Sidik Jari
              </button>
              <button
                onClick={requestFinalApproval}
                disabled={flow !== "fingerprint_scanned"}
                className={`h-11 rounded-xl text-sm font-semibold text-white ${
                  flow === "fingerprint_scanned" ? "bg-emerald-500 hover:bg-emerald-600" : "bg-gray-300"
                }`}
              >
                Minta Persetujuan
              </button>
              <button
                onClick={finalizeAndCharge}
                disabled={flow !== "approved"}
                className={`h-11 rounded-xl text-sm font-semibold text-white ${
                  flow === "approved" ? "bg-emerald-500 hover:bg-emerald-600" : "bg-gray-300"
                }`}
              >
                Setujui & Potong Saldo
              </button>
              <button
                onClick={printOrSendReceipt}
                disabled={flow !== "receipt_ready"}
                className={`h-11 rounded-xl text-sm font-semibold text-white ${
                  flow === "receipt_ready" ? "bg-emerald-500 hover:bg-emerald-600" : "bg-gray-300"
                }`}
              >
                Cetak/Kirim Struk
              </button>
            </div>

            {/* Status bar */}
            <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-[13px] text-gray-800">
              <div className="font-semibold text-gray-900">Status:</div>
              <div className="mt-1">
                {flow === "idle" && <span>Scan santri, tambah item, lalu verifikasi.</span>}
                {flow === "fingerprint_scanned" && <span>Sidik jari terverifikasi. Ajukan persetujuan.</span>}
                {flow === "awaiting_approval" && <span>Meminta persetujuan kasir…</span>}
                {flow === "approved" && <span>Disetujui. Silakan potong saldo.</span>}
                {flow === "receipt_ready" && <span>Transaksi selesai. Struk siap dicetak/dikirim.</span>}
              </div>
            </div>
          </div>
        </section>

        <div className="h-2" />
      </div>
    </main>
  );
}
