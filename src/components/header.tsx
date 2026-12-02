import Image from "next/image";
import Link from "next/link";
import { ProfileMenu } from "@/components/profile-menu";
import { LanguageSelector } from "@/components/language-selector";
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
      <div className="header-actions"><LanguageSelector /><ProfileMenu profile={profile} /></div>
    </div>
  </header>;
}
