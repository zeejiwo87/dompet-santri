// app/page.tsx
import Link from "next/link";

export default function Home() {
  const roles = [
    {
      key: "wali",
      title: "Wali Santri",
      desc: "Deposit, riwayat, pengeluaran, pengumuman, SPP (opsional), pesan.",
      href: "/wali",
    },
    {
      key: "kasir",
      title: "Kasir Koperasi",
      desc: "Cek saldo (sidik jari), arus kas, penarikan Rabu, persetujuan transaksi.",
      href: "/kasir",
    },
    {
      key: "manajemen",
      title: "Manajemen",
      desc: "Dashboard & pengaturan kebijakan pesantren.",
      href: "/manajemen",
    },
  ];

  return (
    <main className="min-h-dvh w-full bg-transparent">
      {/* ===== Frame HP saat di desktop (max 430px) ===== */}
      <div className="mx-auto max-w-[430px] px-3">
        {/* Safe area notch */}
        <div className="pt-[env(safe-area-inset-top)]" />

        {/* App bar */}
        <header className="px-1 py-3 flex items-center gap-3">
          <span
            aria-hidden
            className="inline-block h-8 w-8 rounded-full bg-emerald-500"
          />
          <div className="min-w-0">
            <h1 className="text-base font-bold text-gray-900 truncate">
              Dompet Santri
            </h1>
            <p className="text-xs text-gray-600">Aman & transparan</p>
          </div>
        </header>

        {/* Hero */}
        <section className="px-1">
          <div className="rounded-2xl bg-white/80 border border-emerald-200 p-4 shadow-lg backdrop-blur">
            <h2 className="text-lg font-semibold text-gray-900">
              Pilih Peran Anda
            </h2>
            <p className="mt-1 text-sm text-gray-700">
              Masuk sebagai Wali Santri, Kasir Koperasi, atau Manajemen.
            </p>

            {/* Quick badges */}
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-[12px] font-medium text-emerald-700 border border-emerald-200">
                Verifikasi sidik jari
              </span>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-[12px] font-medium text-emerald-700 border border-emerald-200">
                Penarikan: Rabu
              </span>
            </div>
          </div>
        </section>

        {/* Role cards */}
        <nav className="mt-4 px-1 space-y-3">
          {roles.map((r) => (
            <Link
              key={r.key}
              href={r.href}
              className="block rounded-2xl border border-emerald-200 bg-white/80 p-4 shadow-lg backdrop-blur transition active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              <div className="flex items-start gap-3">
                {/* Icon bulat aksen */}
                <span
                  aria-hidden
                  className="mt-1 inline-block h-3 w-3 rounded-full bg-emerald-500"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-base font-semibold text-gray-900">
                      {r.title}
                    </h3>
                    {/* Chevron */}
                    <svg
                      className="h-5 w-5 text-emerald-600"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                    >
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </div>
                  <p className="mt-1 text-sm text-gray-700">{r.desc}</p>

                  {/* tombol penuh lebar */}
                  <div className="mt-3">
                    <span className="inline-flex h-11 w-full items-center justify-center rounded-full bg-emerald-500 px-4 text-sm font-semibold text-white hover:bg-emerald-600 active:bg-emerald-700">
                      Masuk
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </nav>

        {/* Info kebijakan */}
        <section className="px-1 mt-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-[13px] text-gray-800">
            <strong className="text-gray-900">Catatan:</strong> Penarikan saldo
            koperasi hanya <strong>Rabu</strong>. Transaksi santri wajib
            verifikasi <strong>sidik jari</strong> di kasir.
          </div>
        </section>

        {/* Spacer agar konten tidak ketutup bottom bar */}
        <div className="h-2" />
      </div>

      
    </main>
  );
}
