"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo, useState, type ReactNode } from "react";

// ================= Types =================
export type AnnKind = "kegiatan" | "jadwal" | "edaran";
export type AnnStatus = "active" | "scheduled" | "expired"; // aktif sekarang, dijadwalkan, sudah lewat
export type AnnType = "banner" | "text";

export type Announcement = {
  id: string;
  type: AnnType; // "banner" atau "text"
  kind: AnnKind; // kategori utama
  status: AnnStatus;
  title: string;
  subtitle?: string;
  body?: string; // untuk text
  imageUrl?: string; // untuk banner
  startsAt?: string; // ISO date-time
  endsAt?: string; // ISO date-time
  tags?: string[];
  attachments?: { label: string; href: string }[];
};

// ================= Mock Data (Template Demo) =================
const ANNOUNCEMENTS: Announcement[] = [
  {
    id: "a1",
    type: "banner",
    kind: "kegiatan",
    status: "active",
    title: "Peringatan Maulid Nabi",
    subtitle: "Aula Pesantren • 07:30 WIB",
    imageUrl: "/maulid.jpg",
    startsAt: "2025-10-05T07:30:00+07:00",
    endsAt: "2025-10-05T11:00:00+07:00",
    tags: ["umum", "santri", "wali"],
  },
  {
    id: "a2",
    type: "text",
    kind: "edaran",
    status: "active",
    title: "Edaran: Kunjungan Wali Santri",
    subtitle: "Ketentuan kunjungan akhir pekan bulan Oktober",
    body:
      "Wali santri diperkenankan berkunjung setiap Sabtu pukul 14:00–17:00. Dimohon membawa kartu identitas dan mematuhi protokol yang berlaku.",
    tags: ["edaran", "wali"],
    attachments: [{ label: "Surat Edaran (PDF)", href: "/docs/edaran-oktober.pdf" }],
    startsAt: "2025-10-01T00:00:00+07:00",
    endsAt: "2025-10-31T23:59:59+07:00",
  },
  {
    id: "a3",
    type: "text",
    kind: "jadwal",
    status: "scheduled",
    title: "Jadwal UTS Semester Ganjil",
    subtitle: "Kelas 7–12 • 21–25 Oktober 2025",
    body: "Detail mata pelajaran akan diumumkan H-5. Pastikan putra/putri menyiapkan perlengkapan alat tulis.",
    tags: ["akademik", "jadwal"],
    startsAt: "2025-10-21T00:00:00+07:00",
    endsAt: "2025-10-25T23:59:59+07:00",
  },
  {
    id: "a4",
    type: "banner",
    kind: "kegiatan",
    status: "expired",
    title: "Kerja Bakti Asrama",
    subtitle: "Sudah selesai • Terima kasih partisipasinya",
    imageUrl: "/kerjabakti.jpg",
    startsAt: "2025-09-20T07:00:00+07:00",
    endsAt: "2025-09-20T10:30:00+07:00",
    tags: ["asrama"],
  },
];

// ================= Utils =================
const fmtDateTime = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString("id-ID", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "-";

// ================= Page =================
export default function PagePengumuman() {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<"semua" | AnnKind>("semua");
  const [status, setStatus] = useState<"semua" | AnnStatus>("semua");

  const items = useMemo(() => {
    return ANNOUNCEMENTS.filter((a) => {
      if (kind !== "semua" && a.kind !== kind) return false;
      if (status !== "semua" && a.status !== status) return false;
      if (q) {
        const blob = `${a.title} ${a.subtitle ?? ""} ${a.body ?? ""} ${(a.tags ?? []).join(" ")}`.toLowerCase();
        if (!blob.includes(q.toLowerCase())) return false;
      }
      return true;
    });
  }, [q, kind, status]);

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
              <p className="text-[11px] text-emerald-800/70">Informasi Resmi</p>
              <h1 className="text-base font-bold text-emerald-950 truncate">Pengumuman Pesantren</h1>
            </div>
          </div>
        </header>

        {/* Controls */}
        <section className="px-1">
          <div className="rounded-2xl bg-white/80 ring-1 ring-emerald-900/10 backdrop-blur-sm p-3 shadow">
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 rounded-xl bg-emerald-900/5 ring-1 ring-emerald-900/10 px-3">
                  <svg className="h-4 w-4 shrink-0 text-emerald-900/70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <circle cx="11" cy="11" r="8" />
                    <path d="M21 21l-4.3-4.3" />
                  </svg>
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Cari judul, isi, atau tag..."
                    className="h-9 w-full bg-transparent text-sm text-emerald-950 placeholder:text-emerald-900/50 outline-none"
                  />
                </div>
              </div>
              <Segmented<"semua" | AnnKind>
                value={kind}
                onChange={setKind}
                items={[
                  { key: "semua", label: "Semua" },
                  { key: "kegiatan", label: "Kegiatan" },
                  { key: "jadwal", label: "Jadwal" },
                  { key: "edaran", label: "Edaran" },
                ]}
              />
            </div>

            <div className="mt-3 flex items-center gap-1 overflow-x-auto">
              <Chip active={status === "semua"} onClick={() => setStatus("semua")}>Semua Status</Chip>
              <Chip active={status === "active"} onClick={() => setStatus("active")}>
                <i className="h-2 w-2 rounded-full bg-emerald-700 inline-block" /> Aktif
              </Chip>
              <Chip active={status === "scheduled"} onClick={() => setStatus("scheduled")}>
                <i className="h-2 w-2 rounded-full bg-amber-500 inline-block" /> Terjadwal
              </Chip>
              <Chip active={status === "expired"} onClick={() => setStatus("expired")}>
                <i className="h-2 w-2 rounded-full bg-rose-600 inline-block" /> Selesai
              </Chip>
            </div>
          </div>
        </section>

        {/* List */}
        <section className="mt-3 px-1">
          {items.length === 0 ? (
            <EmptyState />
          ) : (
            <ul className="space-y-3">
              {items.map((a) => (
                <li key={a.id}>
                  <AnnouncementCard a={a} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="h-24" />
      </div>
    </main>
  );
}

// ================= Components =================
function AnnouncementCard({ a }: { a: Announcement }) {
  const badge = (
    <StatusBadge status={a.status} />
  );

  if (a.type === "banner") {
    return (
      <article className="overflow-hidden rounded-2xl bg-white ring-1 ring-emerald-900/10 shadow">
        <div className="relative aspect-[16/9] w-full bg-emerald-900/5">
          {a.imageUrl ? (
            <Image src={a.imageUrl} alt={a.title} fill className="object-cover" />
          ) : (
            <div className="absolute inset-0 grid place-items-center text-emerald-900/50">
              {imageIcon(28)}
            </div>
          )}
          <div className="absolute left-3 top-3">{badge}</div>
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-black/0 p-3 text-white">
            <h3 className="text-sm font-semibold">{a.title}</h3>
            {a.subtitle ? <p className="text-[12px] opacity-90">{a.subtitle}</p> : null}
          </div>
        </div>
        <FooterMeta a={a} />
      </article>
    );
  }

  // text card
  return (
    <article className="rounded-2xl bg-white/80 ring-1 ring-emerald-900/10 backdrop-blur-sm p-3 shadow">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <KindBadge k={a.kind} />
            {badge}
          </div>
          <h3 className="mt-1 text-sm font-semibold text-emerald-950">{a.title}</h3>
          {a.subtitle ? <p className="text-[12px] text-emerald-900/80">{a.subtitle}</p> : null}
          {a.body ? <p className="mt-1 text-[13px] text-emerald-900/80 whitespace-pre-line">{a.body}</p> : null}
          {a.attachments && a.attachments.length > 0 ? (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {a.attachments.map((f) => (
                <a key={f.href} href={f.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full ring-1 ring-emerald-200 px-2 py-0.5 text-[11px] text-emerald-900 hover:bg-emerald-50">
                  {fileIcon()} {f.label}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      <FooterMeta a={a} />
    </article>
  );
}

function FooterMeta({ a }: { a: Announcement }) {
  return (
    <div className="flex items-center justify-between px-3 py-2 text-[11px] text-emerald-900/70">
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-emerald-700 inline-block" /> {a.kind}</span>
        {a.startsAt ? <span>Mulai: {fmtDateTime(a.startsAt)}</span> : null}
        {a.endsAt ? <span>Selesai: {fmtDateTime(a.endsAt)}</span> : null}
      </div>
      <div className="flex items-center gap-1">
        {(a.tags ?? []).slice(0, 3).map((t) => (
          <span key={t} className="rounded-full bg-emerald-900/5 ring-1 ring-emerald-900/10 px-2 py-0.5">#{t}</span>
        ))}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: AnnStatus }) {
  if (status === "active") return <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700 text-white px-2 py-0.5 text-[11px]">{checkIcon()} Aktif</span>;
  if (status === "scheduled") return <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-900 ring-1 ring-amber-300 px-2 py-0.5 text-[11px]">{clockIcon()} Terjadwal</span>;
  return <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 text-rose-900 ring-1 ring-rose-300 px-2 py-0.5 text-[11px]">{xIcon()} Selesai</span>;
}

function KindBadge({ k }: { k: AnnKind }) {
  const map: Record<AnnKind, ReactNode> = {
    kegiatan: megaphoneIcon(),
    jadwal: calendarIcon(),
    edaran: mailIcon(),
  };
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-900/5 ring-1 ring-emerald-900/10 px-2 py-0.5 text-[11px] text-emerald-900">
      {map[k]} {k}
    </span>
  );
}

function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 ring-1 text-[12px] transition ${active ? "bg-emerald-700 text-white ring-emerald-700 shadow" : "bg-white text-emerald-900 ring-emerald-200 hover:bg-emerald-50"}`}
    >
      {children}
    </button>
  );
}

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

function EmptyState() {
  return (
    <div className="rounded-2xl bg-white/80 ring-1 ring-emerald-900/10 backdrop-blur-sm p-6 text-center text-emerald-900">
      <div className="mx-auto mb-2 h-12 w-12 rounded-2xl bg-emerald-700 grid place-items-center text-white">{megaphoneIcon()}</div>
      <p className="font-semibold">Belum ada pengumuman</p>
      <p className="text-[13px] text-emerald-900/70">Admin bisa menambah pengumuman bertipe banner atau teks dari panel admin.</p>
    </div>
  );
}

// ================= Icons =================
function checkIcon() { return (<svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>); }
function clockIcon() { return (<svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>); }
function xIcon() { return (<svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>); }
function imageIcon(size = 20) { return (<svg viewBox="0 0 24 24" className={`h-[${size}px] w-[${size}px]`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>); }
function fileIcon() { return (<svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/></svg>); }
function calendarIcon() { return (<svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>); }
function mailIcon() { return (<svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16v16H4z"/><path d="M22 6l-10 7L2 6"/></svg>); }
function megaphoneIcon() { return (<svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M3 11v-1a4 4 0 014-4h11"/><path d="M7 15v2a4 4 0 004 4h1"/><path d="M18 8v8"/></svg>); }
