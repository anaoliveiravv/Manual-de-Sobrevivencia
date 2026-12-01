import Image from "next/image";
import Link from "next/link";
import { Accessibility, ArrowRight, Building2, DoorOpen, FlaskConical, Map, Settings } from "lucide-react";
import campus from "@/assets/ceuma-renascenca.jpg";
import { getFeaturedLocations } from "@/data/catalog";
import { SearchForm } from "@/components/search-form";
import { LocationList } from "@/components/ui";

const shortcuts = [
  { name: "Salas", icon: DoorOpen, href: "/buscar?categoria=salas" },
  { name: "Laboratórios", icon: FlaskConical, href: "/buscar?categoria=laboratorios" },
  { name: "Setores", icon: Building2, href: "/buscar?categoria=setores" },
  { name: "Banheiros", icon: Accessibility, href: "/buscar?categoria=banheiros" },
  { name: "Serviços", icon: Settings, href: "/buscar?categoria=servicos" },
  { name: "Mapa", icon: Map, href: "/mapa" },
];

export default function Home() {
  return <div className="wrap page home">
    <section className="home-hero" aria-labelledby="home-title">
      <div className="home-hero-main">
        <div className="home-hero-copy">
          <h1 id="home-title">Onde você <span>quer ir?</span></h1>
          <p>Encontre salas, setores e serviços da CEUMA.</p>
        </div>
        <Image
          className="home-hero-image"
          src={campus}
          alt="Fachada da Universidade CEUMA no Campus Renascença"
          sizes="(min-width: 80rem) 560px, (min-width: 64rem) 48vw, (min-width: 62rem) 420px, 42vw"
          fetchPriority="high"
          loading="eager"
        />
      </div>
      <SearchForm action="/buscar" placeholder="Ex.: Laboratório de Informática" />
    </section>
    <section className="section" aria-labelledby="categories-title">
      <h2 id="categories-title">Acesso rápido</h2>
      <div className="shortcut-grid">{shortcuts.map(({ name, icon: Icon, href }) =>
        <Link href={href} key={name} className="shortcut">
          <span><Icon size={22} aria-hidden="true" /></span>
          {name}
        </Link>
      )}</div>
    </section>
    <section className="section" aria-labelledby="useful-title">
      <div className="section-heading">
        <h2 id="useful-title">Locais úteis</h2>
        <Link href="/buscar" className="text-link">Ver todos <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
      <LocationList locations={getFeaturedLocations().slice(0, 3)} namesOnly />
    </section>
  </div>;
}
