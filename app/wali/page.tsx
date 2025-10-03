// app/wali/page.tsx
import type { Metadata } from "next";
import WaliClient from "./_components/WaliClient";

export const metadata: Metadata = {
  title: "Wali Santri — Dompet Santri",
  description:
    "Tampilan e-wallet: saldo, deposit, riwayat, pengeluaran, pengumuman, SPP, dan pesan untuk anak.",
};

export default function WaliPage() {
  return <WaliClient />;
}
