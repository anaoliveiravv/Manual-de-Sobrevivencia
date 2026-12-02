"use client";

import Image from "next/image";
import Link from "next/link";
import { Accessibility, ArrowRight, Building2, DoorOpen, FlaskConical, Map, Settings } from "lucide-react";
import campus from "@/assets/ceuma-renascenca.jpg";
import { getFeaturedLocations } from "@/data/catalog";
import { SearchForm } from "@/components/search-form";
import { LocationList } from "@/components/ui";
import { useLanguage } from "@/components/language-selector";

const shortcuts = [
  { name: "Salas", icon: DoorOpen, href: "/buscar?categoria=salas" },
  { name: "Laboratórios", icon: FlaskConical, href: "/buscar?categoria=laboratorios" },
  { name: "Setores", icon: Building2, href: "/buscar?categoria=setores" },
  { name: "Banheiros", icon: Accessibility, href: "/buscar?categoria=banheiros" },
  { name: "Serviços", icon: Settings, href: "/buscar?categoria=servicos" },
  { name: "Mapa", icon: Map, href: "/mapa" },
];

export default function Home() {
  const language = useLanguage();
  const english = language === "en";
  const spanish = language === "es";
  return <div className="wrap page home">
    <section className="home-hero" aria-labelledby="home-title">
      <div className="home-hero-main">
        <div className="home-hero-copy">
          <h1 id="home-title">{english ? "Where do you " : spanish ? "¿A dónde " : "Onde você "}<span>{english ? "want to go?" : spanish ? "quieres ir?" : "quer ir?"}</span></h1>
          <p>{english ? "Find CEUMA classrooms, departments and services." : spanish ? "Encuentra aulas, departamentos y servicios de CEUMA." : "Encontre salas, setores e serviços da CEUMA."}</p>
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
      <SearchForm action="/buscar" placeholder={english ? "E.g. Computer Lab" : spanish ? "Ej.: Laboratorio de Informática" : "Ex.: Laboratório de Informática"} />
    </section>
    <section className="section" aria-labelledby="categories-title">
      <h2 id="categories-title">{english ? "Quick access" : spanish ? "Acceso rápido" : "Acesso rápido"}</h2>
      <div className="shortcut-grid">{shortcuts.map(({ name, icon: Icon, href }) =>
        <Link href={href} key={name} className="shortcut">
          <span><Icon size={22} aria-hidden="true" /></span>
          {english ? ({ Salas: "Classrooms", "Laboratórios": "Laboratories", Setores: "Departments", Banheiros: "Restrooms", "Serviços": "Services", Mapa: "Map" } as Record<string, string>)[name] : spanish ? ({ Salas: "Aulas", "Laboratórios": "Laboratorios", Setores: "Departamentos", Banheiros: "Baños", "Serviços": "Servicios", Mapa: "Mapa" } as Record<string, string>)[name] : name}
        </Link>
      )}</div>
    </section>
    <section className="section" aria-labelledby="useful-title">
      <div className="section-heading">
        <h2 id="useful-title">{english ? "Useful places" : spanish ? "Lugares útiles" : "Locais úteis"}</h2>
        <Link href="/buscar" className="text-link">{english ? "View all" : "Ver todos"} <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
      <LocationList locations={getFeaturedLocations().slice(0, 3)} namesOnly />
    </section>
  </div>;
}
