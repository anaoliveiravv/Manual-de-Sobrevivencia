import type { Metadata } from "next";
import { CampusNavigator } from "@/components/campus-navigator";

export const metadata: Metadata = { title: "Demonstração de navegação no campus" };

export default function MapPage() {
  return <div className="wrap page map-page">
    <h1 className="sr-only">Mapa do campus</h1>
    <CampusNavigator />
  </div>;
}
