"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { LogOut, UserRound } from "lucide-react";
import { useEnglish } from "@/components/language-selector";

export function ProfileMenu({ profile }: { profile: string }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const english = useEnglish();

  useEffect(() => {
    const closeOnPageHide = () => { if (menu.current) menu.current.open = false; };
    window.addEventListener("pagehide", closeOnPageHide);
    return () => window.removeEventListener("pagehide", closeOnPageHide);
  }, []);

  return <details className="profile-menu" ref={menu}>
    <summary className="profile-trigger" aria-label="Abrir perfil">
      <UserRound size={21} aria-hidden="true" />
    </summary>
    <div className="profile-popover">
      <span className="profile-caption">{english ? "Access profile" : "Perfil de acesso"}</span>
      <strong>{english ? (profile === "Administrador" ? "Administrator" : "Visitor") : profile}</strong>
      <Link href="/" className="profile-signout" onClick={() => { if (menu.current) menu.current.open = false; }}>
        <LogOut size={17} aria-hidden="true" /> {english ? "Sign out" : "Sair da conta"}
      </Link>
    </div>
  </details>;
}
