import Link from "next/link";
import { campusAreas, categories, getCampusArea, getLocations, type CampusLocation } from "@/data/catalog";
import { terreoLandmarks, terreoPlaces } from "@/data/terreo-map";
import { filterLocations } from "@/lib/search";
import { CampusMap } from "@/components/campus-map";
import { SearchForm } from "@/components/search-form";
import { EmptyState } from "@/components/ui";

export const metadata = { title: "Mapa do campus" };
type MapParams = { q?: string; area?: string; local?: string; categoria?: string };
type Params = Promise<{ [Key in keyof MapParams]: string | string[] }>;

function mapHref(params: MapParams) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  return `/mapa?${search}`;
}

export default async function MapPage({ searchParams }: { searchParams: Params }) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const area = campusAreas.find(({ id }) => id === params.area)?.id;
  const category = typeof params.categoria === "string" && Object.hasOwn(categories, params.categoria) ? params.categoria : "";
  const landmarks: CampusLocation[] = terreoLandmarks.map((place) => ({
    ...place,
    description: place.location,
    keywords: [],
    category: "outros",
    area: "patio",
    floor: "Térreo",
    verificationStatus: "demo",
  }));
  const locations = [...getLocations(), ...landmarks];
  const places = filterLocations(locations.map((place) => ({
    ...place,
    keywords: [...place.keywords, terreoPlaces[place.id]?.label ?? ""],
  })), { query, category });
  const visiblePlaces = area ? places.filter((place) => getCampusArea(place) === area) : places;
  const showResults = Boolean(query || category || area);

  return <div className="wrap page map-page">
    <h1 className="sr-only">Mapa do campus</h1>
    <CampusMap locations={locations}>
      <SearchForm action="/mapa" query={query} key={query} label="Buscar no mapa" placeholder="Busque um local no mapa" />
      {showResults ? <section className="map-results" aria-labelledby="map-results-title">
        <h2 id="map-results-title">Resultados da busca</h2>
        {visiblePlaces.length ? <ul className="location-list">{visiblePlaces.map((place) =>
          <li key={place.id}>
            <Link className="location-row" href={mapHref({ q: query, area, local: place.id, categoria: category })} scroll={false}>
              <strong>{place.name}</strong>
            </Link>
          </li>
        )}</ul> : <EmptyState>Tente outro nome.</EmptyState>}
      </section> : null}
    </CampusMap>
  </div>;
}
