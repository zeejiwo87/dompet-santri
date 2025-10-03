// app/_components/BottomNav.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType, SVGProps } from "react";

type NavItem = {
  key: "home" | "deposit" | "profil";
  label: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  isActive: boolean;
};

export default function BottomNav() {
  const pathname = usePathname();

  const items: NavItem[] = [
    {
      key: "home",
      label: "Beranda",
      href: "/wali",                         // ⬅️ Home ke WaliClient
      icon: HomeIcon,
      isActive: pathname === "/wali",        // ⬅️ Aktif hanya di /wali
    },
    {
      key: "deposit",
      label: "Deposit",
      href: "/wali/deposit",
      icon: DepositIcon,
      isActive: pathname.startsWith("/wali/deposit"),
    },
    {
      key: "profil",
      label: "Profil",
      href: "/wali/profil",
      icon: ProfileIcon,
      isActive: pathname.startsWith("/wali/profil"),
    },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50">
      <div className="px-1 pb-[calc(10px+env(safe-area-inset-bottom))] pt-2">
        <div className="mx-auto max-w-[430px] rounded-2xl border border-emerald-200 bg-white/90 backdrop-blur shadow-lg">
          <ul className="grid grid-cols-3">
            {items.map(({ key, label, href, icon: Icon, isActive }) => (
              <li key={key}>
                <Link
                  href={href}
                  className="flex flex-col items-center gap-1 py-2 focus:outline-none"
                  aria-current={isActive ? "page" : undefined}
                >
                  <span
                    className={[
                      "inline-flex h-9 w-9 items-center justify-center rounded-full",
                      isActive
                        ? "bg-emerald-500 text-white"
                        : "bg-emerald-50 text-emerald-700 border border-emerald-200",
                    ].join(" ")}
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span
                    className={[
                      "text-[11px] font-medium",
                      isActive ? "text-emerald-700" : "text-gray-700",
                    ].join(" ")}
                  >
                    {label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
}

function HomeIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M3 11l9-7 9 7" />
      <path d="M9 22V12h6v10" />
    </svg>
  );
}
function DepositIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <rect x="3" y="4" width="18" height="14" rx="2" />
      <path d="M12 8v6M9 11h6" />
    </svg>
  );
}
function ProfileIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M20 21a8 8 0 10-16 0" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
