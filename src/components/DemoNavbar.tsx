"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Landmark, RotateCcw, ShieldCheck, UserCog } from "lucide-react";
import { usePortal } from "@/lib/store";

const NAV_ITEMS = [
  {
    href: "/demo-muni",
    label: "Demo Web Muni",
    icon: Landmark,
  },
  {
    href: "/norpatagonia",
    label: "Portal APAS",
    icon: Building2,
  },
  {
    href: "/mi-perfil",
    label: "Mi Perfil (Productor)",
    icon: UserCog,
  },
  {
    href: "/admin",
    label: "Panel Admin APAS",
    icon: ShieldCheck,
  },
] as const;

export function DemoNavbar() {
  const pathname = usePathname();
  const { resetDemoData } = usePortal();

  if (pathname?.startsWith("/embed")) {
    return null;
  }

  return (
    <div className="sticky top-0 z-50 border-b border-slate-800 bg-slate-900/95 text-slate-100 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-emerald-300 uppercase ring-1 ring-emerald-500/30">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            Modo Prototipo
          </span>
          <span className="hidden text-xs text-slate-400 md:inline">
            Navegación rápida de demo
          </span>
        </div>

        <nav
          aria-label="Vistas del prototipo"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-800/80 p-1 ring-1 ring-slate-700/70"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href === "/demo-muni" && pathname === "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-[#0F4C5C] text-white shadow-xs ring-1 ring-white/15"
                    : "text-slate-300 hover:bg-slate-700/60 hover:text-white"
                }`}
              >
                <Icon className="size-3.5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={resetDemoData}
          title="Restaurar datos iniciales de la demo"
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
        >
          <RotateCcw className="size-3.5" />
          <span className="hidden sm:inline">Restaurar demo</span>
        </button>
      </div>
    </div>
  );
}
