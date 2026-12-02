"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, House, Map, Search } from "lucide-react";
import { useLanguage } from "@/components/language-selector";

const tabs = [
  { href: "/inicio", label: "Início", icon: House },
  { href: "/buscar", label: "Buscar", icon: Search },
  { href: "/mapa", label: "Mapa", icon: Map },
  { href: "/assistente", label: "Assistente", icon: Bot },
] as const;

export function BottomNav({ desktop = false }: { desktop?: boolean }) {
  const language = useLanguage();
  const pathname = usePathname();
  const active = pathname.startsWith("/locais/") || pathname === "/setores" ? "/buscar"
    : pathname === "/ajuda" || pathname === "/guia-do-calouro" ? "/assistente" : pathname;

  return <nav className={desktop ? "bottom-nav desktop-nav hidden" : "bottom-nav mobile-nav"} aria-label="Navegação principal">
    <div className="bottom-nav-inner">
      {tabs.map(({ href, icon: Icon, label }) => <Link href={href} key={href}
        aria-current={active === href ? (pathname === href ? "page" : "location") : undefined}>
        <Icon size={21} strokeWidth={2} aria-hidden="true" />
        <span>{language === "en" ? ({ "Início": "Home", Buscar: "Search", Mapa: "Map", Assistente: "Assistant" } as Record<string, string>)[label] : language === "es" ? ({ "Início": "Inicio", Buscar: "Buscar", Mapa: "Mapa", Assistente: "Asistente" } as Record<string, string>)[label] : label}</span>
      </Link>)}
    </div>
  </nav>;
}
