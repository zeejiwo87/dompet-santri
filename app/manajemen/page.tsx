// app/manajemen/page.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

// ===== Helpers =====
const formatIDR = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(
    isFinite(n) ? n : 0
  );

// ===== Types =====
type Role = "WALI" | "KASIR" | "MANAJEMEN" | "SANTRI";

type UserRow = {
  id: string;
  name: string;
  role: Role;
  active: boolean;
};

type Policy = {
  spendingDailyLimit: number; // batas harian belanja santri
  withdrawalDay: "Senin" | "Selasa" | "Rabu" | "Kamis" | "Jumat" | "Sabtu" | "Minggu";
  withdrawalTypes: string[]; // contoh: ["Koperasi", "Bank"]
  coopCatalogTags: string[]; // tag katalog koperasi
};

export default function ManajemenPage() {
  // ======== MOCK: Ringkasan Keuangan Terpusat ========
  const [sumDeposit, setSumDeposit] = useState(12500000);
  const [sumBelanja, setSumBelanja] = useState(8300000);
  const [sumSPP, setSumSPP] = useState(5400000);
  const nett = useMemo(() => sumDeposit + sumSPP - sumBelanja, [sumDeposit, sumBelanja, sumSPP]);

  // ======== MOCK: Pengguna & Hak Akses ========
  const [q, setQ] = useState("");
  const [users, setUsers] = useState<UserRow[]>([
    { id: "U-001", name: "Ahmad Fauzy", role: "MANAJEMEN", active: true },
    { id: "U-002", name: "Zein", role: "KASIR", active: true },
    { id: "U-003", name: "Vendi", role: "WALI", active: true },
    { id: "U-004", name: "Syifa Aulia", role: "SANTRI", active: true },
    { id: "U-005", name: "Kasir 2", role: "KASIR", active: false },
  ]);
  const filtered = useMemo(
    () => users.filter((u) => `${u.id} ${u.name} ${u.role}`.toLowerCase().includes(q.toLowerCase())),
    [users, q]
  );

  function toggleActive(id: string) {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, active: !u.active } : u)));
  }

  function cycleRole(id: string) {
    const order: Role[] = ["SANTRI", "WALI", "KASIR", "MANAJEMEN"];
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, role: order[(order.indexOf(u.role) + 1) % order.length] }
          : u
      )
    );
  }

  // ======== Kebijakan ========
  const [policy, setPolicy] = useState<Policy>({
    spendingDailyLimit: 50000,
    withdrawalDay: "Rabu",
    withdrawalTypes: ["Koperasi"],
    coopCatalogTags: ["snack", "minuman", "alat-tulis"],
  });

  // simple persistence (localStorage)
  useEffect(() => {
    try {
      const raw = localStorage.getItem("ds_policy");
      if (raw) setPolicy(JSON.parse(raw));
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("ds_policy", JSON.stringify(policy));
    } catch {}
  }, [policy]);

  // ======== Pengumuman & Materi Sosialisasi ========
  type Ann = { id: string; title: string; body: string; pinned?: boolean };
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [anns, setAnns] = useState<Ann[]>([
    { id: "A-001", title: "Penarikan Koperasi", body: "Penarikan kas hanya Rabu.", pinned: true },
    { id: "A-002", title: "Sosialisasi Adab Belanja", body: "Jagalah antrian, sopan saat di kasir." },
  ]);

  function addAnn() {
    if (!annTitle.trim() || !annBody.trim()) return;
    setAnns((prev) => [{ id: Math.random().toString(36).slice(2), title: annTitle.trim(), body: annBody.trim() }, ...prev]);
    setAnnTitle("");
    setAnnBody("");
  }
  function removeAnn(id: string) {
    setAnns((prev) => prev.filter((a) => a.id !== id));
  }
  function togglePin(id: string) {
    setAnns((prev) => prev.map((a) => (a.id === id ? { ...a, pinned: !a.pinned } : a)));
  }

  // ======== Deriveds ========
  const typesAsText = useMemo(() => (policy.withdrawalTypes.length ? policy.withdrawalTypes.join(", ") : "-"), [policy.withdrawalTypes]);

  return (
    <main className="min-h-dvh w-full bg-transparent">
      <div className="mx-auto max-w-[1024px] px-3">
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
            <h1 className="text-base font-bold text-gray-900 truncate">Manajemen Pesantren</h1>
            <p className="text-xs text-gray-600">Dashboard & Pengaturan</p>
          </div>
        </header>

        {/* DASHBOARD KEUANGAN TERPUSAT */}
        <section className="px-1 mt-2">
          <div className="rounded-2xl bg-white/80 border border-emerald-200 p-4 shadow-lg backdrop-blur">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-gray-900">Dashboard Keuangan</h2>
              <button
                onClick={() => {
                  // simulasi refresh angka
                  setSumDeposit((v) => v + 100000);
                  setSumBelanja((v) => Math.max(0, v - 50000));
                  setSumSPP((v) => v + 75000);
                }}
                className="text-xs rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-700 hover:bg-emerald-100"
              >
                Refresh Mock
              </button>
            </div>
            <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <div className="text-gray-600">Total Deposit</div>
                <div className="font-bold text-gray-900">{formatIDR(sumDeposit)}</div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <div className="text-gray-600">Total Belanja</div>
                <div className="font-bold text-gray-900">{formatIDR(sumBelanja)}</div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <div className="text-gray-600">Total SPP</div>
                <div className="font-bold text-gray-900">{formatIDR(sumSPP)}</div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-white p-3">
                <div className="text-gray-600">Nett (Deposit + SPP − Belanja)</div>
                <div className={`font-bold ${nett >= 0 ? "text-emerald-700" : "text-red-600"}`}>{formatIDR(nett)}</div>
              </div>
            </div>
          </div>
        </section>

        {/* PENGELOLAAN PENGGUNA & HAK AKSES */}
        <section className="px-1 mt-3">
          <div className="rounded-2xl bg-white/80 border border-emerald-200 p-4 shadow-lg backdrop-blur">
            <h2 className="text-base font-semibold text-gray-900">Pengguna & Hak Akses</h2>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2">
              <input
                className="h-11 rounded-xl border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                placeholder="Cari nama/ID/role..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <button
                onClick={() =>
                  setUsers((prev) => [
                    ...prev,
                    { id: `U-${String(prev.length + 1).padStart(3, "0")}`,
                      name: `User Baru ${prev.length + 1}`,
                      role: "WALI",
                      active: true,
                    },
                  ])
                }
                className="h-11 rounded-xl bg-emerald-500 text-white text-sm font-semibold hover:bg-emerald-600"
              >
                Tambah Pengguna (Mock)
              </button>
              <button
                onClick={() => alert("Ekspor pengguna (mock)")}
                className="h-11 rounded-xl bg-white border border-emerald-200 text-sm font-medium text-gray-800 hover:bg-emerald-50"
              >
                Ekspor CSV
              </button>
            </div>

            <div className="mt-3 rounded-xl border border-emerald-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-emerald-50 text-gray-700">
                  <tr>
                    <th className="px-3 py-2 text-left">ID</th>
                    <th className="px-3 py-2 text-left">Nama</th>
                    <th className="px-3 py-2 text-left">Role</th>
                    <th className="px-3 py-2 text-left">Status</th>
                    <th className="px-3 py-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-100 bg-white">
                  {filtered.map((u) => (
                    <tr key={u.id} className="align-top">
                      <td className="px-3 py-2 font-mono text-gray-900">{u.id}</td>
                      <td className="px-3 py-2 text-gray-900">{u.name}</td>
                      <td className="px-3 py-2">
                        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[12px] text-emerald-700">
                          {u.role}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        {u.active ? (
                          <span className="text-emerald-700">Aktif</span>
                        ) : (
                          <span className="text-gray-500">Nonaktif</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <div className="inline-flex gap-2">
                          <button onClick={() => cycleRole(u.id)} className="rounded-lg border border-emerald-200 bg-white px-2 py-1 text-[12px] hover:bg-emerald-50">
                            Ganti Role
                          </button>
                          <button onClick={() => toggleActive(u.id)} className={`rounded-lg px-2 py-1 text-[12px] ${u.active ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"} border`}>
                            {u.active ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* PENGATURAN KEBIJAKAN */}
        <section className="px-1 mt-3">
          <div className="rounded-2xl bg-white/80 border border-emerald-200 p-4 shadow-lg backdrop-blur">
            <h2 className="text-base font-semibold text-gray-900">Pengaturan Kebijakan</h2>

            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl border border-emerald-200 bg-white p-3">
                <div className="text-sm font-medium text-gray-900">Batas Harian Belanja Santri</div>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    className="h-11 flex-1 rounded-xl border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                    value={policy.spendingDailyLimit}
                    onChange={(e) => setPolicy((p) => ({ ...p, spendingDailyLimit: Number(e.target.value) }))}
                  />
                  <span className="text-sm text-gray-700">{formatIDR(policy.spendingDailyLimit)}</span>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-white p-3">
                <div className="text-sm font-medium text-gray-900">Hari Penarikan</div>
                <div className="mt-2 grid grid-cols-7 gap-1 text-[12px]">
                  {["Senin","Selasa","Rabu","Kamis","Jumat","Sabtu","Minggu"].map((d) => (
                    <button
                      key={d}
                      onClick={() => setPolicy((p) => ({ ...p, withdrawalDay: d as Policy["withdrawalDay"] }))}
                      className={`h-9 rounded-lg border px-2 ${policy.withdrawalDay === d ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-gray-200 bg-white text-gray-700"}`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-[12px] text-gray-600">Saat ini: <strong className="text-emerald-700">{policy.withdrawalDay}</strong></p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-white p-3">
                <div className="text-sm font-medium text-gray-900">Jenis Penarikan Diizinkan</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {["Koperasi","Bank","QRIS"].map((t) => {
                    const checked = policy.withdrawalTypes.includes(t);
                    return (
                      <button
                        key={t}
                        onClick={() => setPolicy((p) => ({
                          ...p,
                          withdrawalTypes: checked ? p.withdrawalTypes.filter((x) => x !== t) : [...p.withdrawalTypes, t],
                        }))}
                        className={`rounded-full border px-3 py-1 text-[12px] ${checked ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-gray-200 bg-white text-gray-700"}`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-[12px] text-gray-600">Aktif: <span className="font-medium text-gray-900">{typesAsText}</span></p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-white p-3">
                <div className="text-sm font-medium text-gray-900">Tag Katalog Koperasi</div>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    className="h-10 flex-1 rounded-xl border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                    placeholder="Tambah tag (Enter)"
                    onKeyDown={(e) => {
                      const el = e.currentTarget as HTMLInputElement;
                      if (e.key === "Enter" && el.value.trim()) {
                        setPolicy((p) => ({ ...p, coopCatalogTags: [...p.coopCatalogTags, el.value.trim()] }));
                        el.value = "";
                      }
                    }}
                  />
                  <button
                    onClick={() => setPolicy((p) => ({ ...p, coopCatalogTags: [] }))}
                    className="h-10 rounded-xl bg-white border border-emerald-200 text-sm px-3 hover:bg-emerald-50"
                  >
                    Reset Tag
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {policy.coopCatalogTags.map((t, i) => (
                    <span key={`${t}-${i}`} className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[12px] text-emerald-700">
                      {t}
                      <button onClick={() => setPolicy((p) => ({ ...p, coopCatalogTags: p.coopCatalogTags.filter((x) => x !== t) }))} className="text-emerald-700/80 hover:text-emerald-900">×</button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-3 flex gap-2">
              <button onClick={() => alert("Kebijakan disimpan (mock)")} className="h-11 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-white hover:bg-emerald-600">Simpan Kebijakan</button>
              <button onClick={() => { localStorage.removeItem("ds_policy"); location.reload(); }} className="h-11 rounded-xl bg-white border border-emerald-200 px-4 text-sm font-medium text-gray-800 hover:bg-emerald-50">Reset Default</button>
            </div>
          </div>
        </section>

        {/* PENGUMUMAN & MATERI SOSIALISASI */}
        <section className="px-1 mt-3 mb-6">
          <div className="rounded-2xl bg-white/80 border border-emerald-200 p-4 shadow-lg backdrop-blur">
            <h2 className="text-base font-semibold text-gray-900">Manajemen Pengumuman & Sosialisasi</h2>

            <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2">
              <input
                className="h-11 rounded-xl border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                placeholder="Judul pengumuman"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
              />
              <input
                className="h-11 rounded-xl border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 md:col-span-2"
                placeholder="Isi singkat / materi"
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
              />
            </div>
            <div className="mt-2 flex gap-2">
              <button onClick={addAnn} className="h-10 rounded-xl bg-emerald-500 px-3 text-sm font-semibold text-white hover:bg-emerald-600">Tambah</button>
              <button onClick={() => alert("Impor file (mock)")} className="h-10 rounded-xl bg-white border border-emerald-200 px-3 text-sm font-medium text-gray-800 hover:bg-emerald-50">Impor</button>
              <button onClick={() => alert("Ekspor (mock)")} className="h-10 rounded-xl bg-white border border-emerald-200 px-3 text-sm font-medium text-gray-800 hover:bg-emerald-50">Ekspor</button>
            </div>

            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2">
              {anns.map((a) => (
                <div key={a.id} className="rounded-xl border border-emerald-200 bg-white p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                        {a.title}
                        {a.pinned && <span className="text-[10px] rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-emerald-700">Pinned</span>}
                      </div>
                      <div className="mt-1 text-[13px] text-gray-700">{a.body}</div>
                    </div>
                    <div className="shrink-0 inline-flex gap-2">
                      <button onClick={() => togglePin(a.id)} className="rounded-lg border border-emerald-200 bg-white px-2 py-1 text-[12px] hover:bg-emerald-50">{a.pinned ? "Unpin" : "Pin"}</button>
                      <button onClick={() => removeAnn(a.id)} className="rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-[12px] text-red-700">Hapus</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
