"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandImage } from "./brand-image";

export const NAV = [
  { href: "/dashboard", label: "Vue d'ensemble" },
  { href: "/dashboard/idees", label: "Idées" },
  { href: "/dashboard/to-do", label: "To do list" },
  { href: "/dashboard/projets", label: "Projets" },
  { href: "/dashboard/ab-tests", label: "A/B tests" },
  { href: "/dashboard/planning", label: "Planning" },
];

function itemClass(active: boolean) {
  return `rounded-lg px-3 py-2 text-sm transition-colors ${
    active
      ? "bg-[#C15F3C]/10 font-medium text-[#C15F3C]"
      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
  }`;
}

/** Navigation latérale (bureau). */
export function SidebarNav() {
  const pathname = usePathname();

  return (
    <>
      <div className="flex h-16 items-center gap-2.5 border-b border-zinc-200 px-5">
        <BrandImage
          src="/logo.png"
          alt=""
          width={800}
          height={800}
          containerClassName="h-8 w-8 shrink-0"
          className="h-full w-full invert mix-blend-multiply"
        />
        <span className="text-sm font-semibold text-zinc-900">Content Univers</span>
      </div>

      <nav className="flex flex-col gap-1 p-3">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={pathname === item.href ? "page" : undefined}
            className={itemClass(pathname === item.href)}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </>
  );
}

/** Navigation horizontale (mobile). */
export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto border-b border-zinc-200 px-4 py-2 sm:hidden">
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={pathname === item.href ? "page" : undefined}
          className={`${itemClass(pathname === item.href)} shrink-0`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
