import Image from "next/image";
import Link from "next/link";
import { LogOut, UserRound } from "lucide-react";
import crest from "@/assets/ceuma.png";
import { BottomNav } from "@/components/bottom-nav";
import { getVerifiedSession } from "@/lib/admin-auth";

export async function Header() {
  const session = await getVerifiedSession();
  const profile = session?.role === "admin" ? "Administrador" : "Visitante";

  return <header className="site-header">
    <div className="wrap header-inner">
      <Link href="/inicio" className="brand-home">
        <Image className="brand-crest" src={crest} alt="" width={40} height={39} />
        <span className="brand">Ceuma Maps<small>CEUMA · Campus Renascença</small></span>
      </Link>
      <BottomNav desktop />
      <details className="profile-menu">
        <summary className="profile-trigger" aria-label="Abrir perfil">
          <UserRound size={21} aria-hidden="true" />
        </summary>
        <div className="profile-popover">
          <span className="profile-caption">Perfil de acesso</span>
          <strong>{profile}</strong>
          <Link href="/" className="profile-signout">
            <LogOut size={17} aria-hidden="true" /> Sair da conta
          </Link>
        </div>
      </details>
    </div>
  </header>;
}
