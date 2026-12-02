"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { Accessibility, ChevronRight, LocateFixed, Route, Volume2, VolumeX } from "lucide-react";
import { FloorMap, walkingHeading, type WalkingPosition } from "@/components/floor-map";
import { translatedLocationName } from "@/components/location-name";
import { useLanguage } from "@/components/language-selector";
import { getLocationAddress, type CampusLocation } from "@/data/catalog";
import { getTerreoAccess, terreoPlaces } from "@/data/terreo-map";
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
  const language = useLanguage();
  const searchParams = useSearchParams();
  const [routeOrigin, setRouteOrigin] = useState("");
  const [isTracking, setIsTracking] = useState(false);
  const [userSvgPos, setUserSvgPos] = useState<WalkingPosition | null>(null);
  const [trackingWarning, setTrackingWarning] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [mobility, setMobility] = useState(false);
  const [vision, setVision] = useState(false);
  const [audio, setAudio] = useState(false);
  const watchId = useRef<number | null>(null);
  const instructions = useRef<HTMLDetailsElement>(null);
  const selectedId = searchParams.get("local");
  const selected = locations.find(({ id }) => id === selectedId);
  const floorLocations = locations.filter(({ id }) => terreoPlaces[id]);
  const routeLocations = locations.filter(({ id }) => getTerreoAccess(id));
  const destination = selected && getTerreoAccess(selected.id) ? selected : undefined;
  const origin = routeOrigin || defaultOrigin;
  const activeRoute = destination ? calculateTerreoRoute(origin, destination.id, routeLocations, userSvgPos, mobility) : null;
  const routeMessage = destination?.id === origin ? "Este local já é a origem da rota."
    : destination && origin === CURRENT_LOCATION_ID && !userSvgPos ? "Aguardando uma posição válida. Você também pode selecionar a origem manualmente."
      : mobility ? "Não há percurso sem escadas cadastrado para este local." : "Não há um percurso cadastrado para este local.";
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

  function showDirections() {
    const details = instructions.current;
    if (!details) return;
    details.open = true;
    details.scrollIntoView({ block: "nearest" });
    details.querySelector("summary")?.focus({ preventScroll: true });
  }

  useEffect(() => () => {
    if (watchId.current !== null) navigator.geolocation?.clearWatch(watchId.current);
    window.speechSynthesis?.cancel();
  }, []);

  useEffect(() => {
    return () => { window.speechSynthesis?.cancel(); };
  }, [origin, destination?.id]);

  function toggleAudio() {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    if (!activeRoute || !("speechSynthesis" in window)) return;
    const speech = new SpeechSynthesisUtterance(activeRoute.steps.join(" "));
    speech.lang = "pt-BR";
    speech.onend = speech.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(speech);
  }

  function changeAudio(enabled: boolean) {
    setAudio(enabled);
    if (!enabled) { window.speechSynthesis?.cancel(); setSpeaking(false); }
  }

  return <section className="campus-map-section" aria-label="Planta do térreo">
    <div className="map-frame">
      <section className="map-options" aria-labelledby="route-options-title">
        <h2 id="route-options-title">Busca e opções de rota</h2>
        {children}
        <div className="route-planner">
          <label className="field">Origem
            <select value={origin} onChange={(event) => setRouteOrigin(event.target.value)} aria-label="Origem da rota">
              {isTracking ? <option value={CURRENT_LOCATION_ID}>Minha localização atual</option> : null}
              {floorLocations.map(({ id, name }) => <option key={id} value={id}>{translatedLocationName(id, name, language)}</option>)}
            </select>
          </label>
          <label className="field">Destino
            <select value={destination?.id ?? ""} onChange={(event) => selectLocation(event.target.value)} aria-label="Destino da rota">
              <option value="">Selecione o destino</option>
              {routeLocations.map(({ id, name }) => <option key={id} value={id}>{translatedLocationName(id, name, language)}</option>)}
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
          <details className="map-accessibility">
            <summary className="secondary"><Accessibility size={18} aria-hidden="true" /> Acessibilidade</summary>
            <div className="map-accessibility-options">
              <label><input type="checkbox" checked={mobility} onChange={(event) => setMobility(event.target.checked)} /> Mobilidade</label>
              <label><input type="checkbox" checked={vision} onChange={(event) => setVision(event.target.checked)} /> Visão</label>
              <label><input type="checkbox" checked={audio} onChange={(event) => changeAudio(event.target.checked)} /> Áudio</label>
            </div>
          </details>
          {audio ? <button type="button" className="secondary map-audio" onClick={toggleAudio} disabled={!activeRoute} aria-label={speaking ? "Parar áudio do trajeto" : "Ouvir trajeto"} aria-pressed={speaking} title={speaking ? "Parar áudio" : "Ouvir trajeto"}>
            {speaking ? <VolumeX size={20} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}
          </button> : null}
        </div>
      </section>
      <FloorMap
        locations={floorLocations}
        selectedId={selected?.id === "biblioteca" ? "escada-biblioteca" : selected?.id}
        destinationId={destination?.id}
        destinationName={destination?.name}
        points={activeRoute?.points}
        largeLabels={vision}
        position={isTracking ? userSvgPos : null}
        onSelect={selectLocation}
      />
    </div>
    {selected ? <article className="map-place-card panel">
      <div className="map-place-heading">
        <div>
          <h2>{translatedLocationName(selected.id, selected.name, language)}</h2>
          {selected.location || getLocationAddress(selected) ? <p>{selected.location || getLocationAddress(selected)}</p> : null}
        </div>
        {selected.verificationStatus !== "demo" ? <Link className="map-place-link"
          href={{ pathname: `/locais/${selected.id}`, query: { voltar: returnTo } }}
          aria-label={`Ver detalhes de ${selected.name}`}><ChevronRight size={21} aria-hidden="true" /></Link> : null}
      </div>
      <button type="button" className="primary" onClick={showDirections}><Route size={17} aria-hidden="true" /> Como chegar</button>
      <details ref={instructions} className="map-directions">
        <summary>Instruções do percurso</summary>
        {activeRoute ? <>
          <p>Rota demonstrativa · confira a sinalização do campus.</p>
          <ol className="map-route-steps">{activeRoute.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
        </> : <p>{routeMessage}</p>}
      </details>
    </article> : null}
  </section>;
}
