"use client";

import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LocateFixed } from "lucide-react";
import { FloorMap, walkingHeading, type WalkingPosition } from "@/components/floor-map";
import type { CampusLocation } from "@/data/catalog";
import { LocationList } from "@/components/ui";
import {
  calculateTerreoRoute,
  CURRENT_LOCATION_ID,
  projectGpsToTerreoSvg,
} from "@/lib/terreo-routing";

const defaultOrigin = "entrada-rua";

type Props = {
  locations: CampusLocation[];
  children: ReactNode;
};

export function CampusMap({ locations, children }: Props) {
  const searchParams = useSearchParams();
  const [routeOrigin, setRouteOrigin] = useState("");
  const [isTracking, setIsTracking] = useState(false);
  const [userSvgPos, setUserSvgPos] = useState<WalkingPosition | null>(null);
  const [trackingWarning, setTrackingWarning] = useState("");
  const watchId = useRef<number | null>(null);
  const selectedId = searchParams.get("local");
  const selected = locations.find(({ id }) => id === selectedId);
  const floorLocations = locations.filter(({ svgPinId, svgCoords }) => svgPinId && svgCoords);
  const destination = selected?.svgPinId && selected.svgCoords ? selected : undefined;
  const origin = routeOrigin || defaultOrigin;
  const activeRoute = destination ? calculateTerreoRoute(origin, destination.id, floorLocations, userSvgPos) : null;
  const returnTo = searchParams.size ? `/mapa?${searchParams}` : "/mapa";

  function selectLocation(id: string) {
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("local", id);
    else url.searchParams.delete("local");
    window.history.replaceState(null, "", url);
  }

  function stopTracking() {
    if (watchId.current !== null) {
      navigator.geolocation?.clearWatch(watchId.current);
      watchId.current = null;
    }
    setIsTracking(false);
    setUserSvgPos(null);
    setRouteOrigin((current) => current === CURRENT_LOCATION_ID ? "" : current);
    setTrackingWarning("");
  }

  function startTracking() {
    if (!navigator.geolocation) {
      setTrackingWarning("Este navegador não disponibiliza localização.");
      return;
    }
    setTrackingWarning("Aguardando sinal GPS...");
    try {
      watchId.current = navigator.geolocation.watchPosition(
        ({ coords }) => {
          const position = projectGpsToTerreoSvg(coords.latitude, coords.longitude);
          setUserSvgPos((previous) => {
            if (!position) return null;
            const moved = previous && Math.hypot(position.x - previous.x, position.y - previous.y) > 2;
            return { ...position, heading: moved ? walkingHeading(previous, position) : previous?.heading ?? -90 };
          });
          setTrackingWarning(position ? "" : "Sua localização foi detectada fora da área navegável do Térreo.");
        },
        () => {
          if (watchId.current !== null) {
            navigator.geolocation.clearWatch(watchId.current);
            watchId.current = null;
          }
          setIsTracking(false);
          setUserSvgPos(null);
          setRouteOrigin((current) => current === CURRENT_LOCATION_ID ? "" : current);
          setTrackingWarning("Não foi possível acompanhar sua posição. Verifique a permissão de localização do navegador.");
        },
        { enableHighAccuracy: true, maximumAge: 1000, timeout: 10000 },
      );
      setRouteOrigin(CURRENT_LOCATION_ID);
      setIsTracking(true);
    } catch {
      watchId.current = null;
      setRouteOrigin((current) => current === CURRENT_LOCATION_ID ? "" : current);
      setTrackingWarning("Não foi possível iniciar o rastreamento de localização.");
    }
  }

  function toggleTracking() {
    if (isTracking) stopTracking();
    else startTracking();
  }

  useEffect(() => () => {
    if (watchId.current !== null) navigator.geolocation?.clearWatch(watchId.current);
  }, []);

  return <section className="campus-map-section" aria-label="Planta do térreo">
    <div className="map-frame">
      <details className="map-options">
        <summary>Busca e opções de rota <ChevronDown size={17} aria-hidden="true" /></summary>
        {children}
        <div className="route-planner">
          <label className="field">Origem
            <select value={origin} onChange={(event) => setRouteOrigin(event.target.value)} aria-label="Origem da rota">
              {isTracking ? <option value={CURRENT_LOCATION_ID}>Minha localização atual</option> : null}
              {floorLocations.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <label className="field">Destino
            <select value={destination?.id ?? ""} onChange={(event) => selectLocation(event.target.value)} aria-label="Destino da rota">
              <option value="">Selecione o destino</option>
              {floorLocations.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <div className="route-planner-actions">
            <button type="button" className="secondary" onClick={toggleTracking}>
              <LocateFixed size={17} aria-hidden="true" />
              {isTracking ? "Parar rastreamento" : "Acompanhar minha posição"}
            </button>
            {selected ? <button type="button" className="secondary" onClick={() => selectLocation("")}>Limpar destino</button> : null}
          </div>
          {trackingWarning ? <p className="tracking-warning" role="status">{trackingWarning}</p> : null}
        </div>
        {activeRoute ? <ol className="map-route-steps">
          {activeRoute.steps.map((step) => <li key={step}>{step}</li>)}
        </ol> : null}
      </details>
      <FloorMap
        locations={floorLocations}
        selectedId={selected?.id}
        destinationId={destination?.id}
        points={activeRoute?.points}
        position={isTracking ? userSvgPos : null}
        onSelect={selectLocation}
      />
    </div>
    {selected ? <div className="map-place-card"><LocationList locations={[selected]} from={returnTo} namesOnly /></div> : null}
  </section>;
}
