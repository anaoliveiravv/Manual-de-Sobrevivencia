import Image from "next/image";
import Link from "next/link";
import crest from "@/assets/ceuma.png";

export function Header() {
  return <header className="site-header">
    <div className="wrap header-inner">
      <Link href="/" className="brand-home">
        <Image className="brand-crest" src={crest} alt="" width={40} height={39} />
        <span className="brand">Manual de Sobrevivência<small>CEUMA · Campus Renascença</small></span>
      </Link>
    </div>
  </header>;
}
