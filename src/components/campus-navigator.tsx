"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { Accessibility, LocateFixed, Navigation, Search } from "lucide-react";
import { campusNodes, destinationIds } from "@/data/campus-navigation";
import { findCampusRoute } from "@/lib/campus-routing";

const CampusMapView = dynamic(() => import("@/components/campus-map-view").then((module) => module.CampusMapView), { ssr: false });

function metersLabel(meters: number) { return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${meters} m`; }

export function CampusNavigator() {
  const [origin, setOrigin] = useState("entrada");
  const [destination, setDestination] = useState("lab-info");
  const [accessible, setAccessible] = useState(false);
  const [floor, setFloor] = useState("Todos os andares");
  const [active, setActive] = useState(false);
  const [search, setSearch] = useState("Laboratório de Informática");
  const route = useMemo(() => findCampusRoute(origin, destination, accessible), [origin, destination, accessible]);
  const destinations = campusNodes.filter(({ id }) => destinationIds.includes(id));
  const routePositions = route?.nodes.map(({ position }) => position) ?? [];
  const routeNodeIds = new Set(route?.nodes.map(({ id }) => id) ?? []);
  const currentNode = campusNodes.find(({ id }) => id === origin)!;
  const destinationNode = campusNodes.find(({ id }) => id === destination)!;
  const floors = ["Todos os andares", ...Array.from(new Set(campusNodes.map(({ floor: nodeFloor }) => nodeFloor)))];

  function confirmHere() {
    if (!active || !route) return;
    const currentIndex = route.nodes.findIndex(({ id }) => id === origin);
    const nextNode = route.nodes[Math.min(currentIndex + 1, route.nodes.length - 1)];
    setOrigin(nextNode.id);
  }

  return <div className="campus-navigator">
    <div className="navigator-heading">
      <div><span className="eyebrow">CAMPUS RENASCENÇA</span><h2>Para onde vamos?</h2></div>
      <span className="demo-pill">DEMONSTRAÇÃO</span>
    </div>
    <label className="navigator-search"><Search size={19} aria-hidden="true" />
      <span className="sr-only">Buscar destino</span>
      <input value={search} onChange={(event) => {
        const value = event.target.value;
        setSearch(value);
        const match = destinations.find(({ label }) => label.toLocaleLowerCase("pt-BR") === value.toLocaleLowerCase("pt-BR"));
        if (match) { setDestination(match.id); setActive(false); }
      }} placeholder="Buscar sala, bloco ou setor" list="campus-destinations" />
      <datalist id="campus-destinations">{destinations.map(({ id, label }) => <option value={label} key={id} />)}</datalist>
    </label>
    <div className="navigator-fields">
      <label className="field">Estou em
        <select value={origin} onChange={(event) => { setOrigin(event.target.value); setActive(false); }}>
          {campusNodes.map((node) => <option key={node.id} value={node.id}>{node.label} · {node.floor}</option>)}
        </select>
      </label>
      <label className="field">Quero chegar a
        <select value={destination} onChange={(event) => {
          setDestination(event.target.value);
          setSearch(destinations.find(({ id }) => id === event.target.value)?.label ?? "");
          setActive(false);
        }}>
          {destinations.map((node) => <option key={node.id} value={node.id}>{node.label}</option>)}
        </select>
      </label>
    </div>
    <label className="accessible-toggle"><input type="checkbox" checked={accessible} onChange={(event) => setAccessible(event.target.checked)} />
      <Accessibility size={18} aria-hidden="true" /> Priorizar rota acessível
    </label>

    <section className="campus-map-shell" aria-label="Mapa OpenStreetMap do Campus Renascença">
      <div className="map-disclaimer"><strong>Mapa do campus</strong><span>Rotas internas ilustrativas, ainda não verificadas.</span></div>
      <CampusMapView floor={floor} origin={origin} destination={destination} routeNodeIds={routeNodeIds} routePositions={routePositions} />
      <label className="floor-control">Andar
        <select value={floor} onChange={(event) => setFloor(event.target.value)}>{floors.map((item) => <option key={item}>{item}</option>)}</select>
      </label>
      <a className="osm-link" href="https://www.openstreetmap.org/way/533398538" target="_blank" rel="noreferrer">Ver referência no OpenStreetMap</a>
    </section>

    <section className="route-card" aria-live="polite">
      <div className="route-points"><span className="route-dot start" />
        <div><small>SAÍDA · {currentNode.floor}</small><strong>{currentNode.label}</strong></div>
        <span className="route-dot end" />
        <div><small>DESTINO · {destinationNode.floor}</small><strong>{destinationNode.label}</strong></div>
      </div>
      {route ? <div className="route-meta"><strong>{metersLabel(route.meters)}</strong><span>·</span><span>cerca de {Math.max(1, Math.ceil(route.meters / 72))} min a pé</span></div> : <p className="route-warning">Não há uma rota {accessible ? "acessível " : ""}cadastrada entre estes pontos.</p>}
      {accessible ? <p className="route-warning">Rota acessível demonstrativa. Rampas e elevadores deste exemplo ainda não foram verificados.</p> : null}
      {route ? <details className="route-instructions" open>
        <summary>{active ? "Instruções do percurso" : `${route.connections.length} passos no percurso`}</summary>
        <ol>{route.connections.map((connection, index) => <li key={`${connection.from}-${connection.to}`}><span>{index + 1}</span>{connection.instruction}</li>)}</ol>
      </details> : null}
      <div className="route-actions">
        <button className="primary navigate-button" type="button" disabled={!route} onClick={() => setActive(true)}><Navigation size={18} aria-hidden="true" />{active ? "Navegação iniciada" : "Iniciar navegação"}</button>
        <button className="secondary here-button" type="button" disabled={!active || !route || origin === destination} onClick={confirmHere}><LocateFixed size={17} aria-hidden="true" />Estou aqui</button>
      </div>
      {active && route ? <p className="manual-location-note">Posição manual: confirme um ponto de referência com “Estou aqui”. O GPS interno não é presumido.</p> : null}
    </section>
    <p className="campus-attribution">O mapa base mostra dados geográficos do OpenStreetMap. A rede interna é uma demonstração fictícia; consulte os locais presencialmente até que os caminhos sejam levantados e verificados.</p>
  </div>;
}
