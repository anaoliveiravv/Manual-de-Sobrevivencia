"use client";

import Image from "next/image";
import { Maximize2, Minus, Plus, X } from "lucide-react";
import { useRef, useState } from "react";
import floorMapImage from "@/assets/planta-terreo.svg";
import type { CampusLocation } from "@/data/catalog";
import type { TerreoPoint } from "@/lib/terreo-routing";

// The illustration, route and locations share the original floor coordinates.
const mapBounds = { x: 28, y: 130, width: 312, height: 570 };
const blockLabels: Record<string, string> = {
  "entrada-rua": "Entrada",
  "entrada-estacionamento": "Entrada 2",
  "estatua-pensador": "Pensador",
  apoio: "Apoio",
  "loja-1": "Loja 1",
  auditorio: "Auditório",
  "wc-1": "WC 1",
  "central-atendimento": "CAA",
  "loja-2": "Loja 2",
  banco: "Banco",
  matriculas: "Matrícula",
  "cafe-cb": "Café",
  "ginasio-quadra": "Ginásio",
  "wc-2": "WC 2",
  "sala-cix": "Sala CIX",
};

export type WalkingPosition = TerreoPoint & { heading: number };

export function walkingHeading(from: TerreoPoint, to: TerreoPoint) {
  return Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI;
}

function startWalkAnimation(motion: SVGElement | null) {
  (motion as SVGAnimateMotionElement | null)?.beginElement?.();
}

type Props = {
  locations: CampusLocation[];
  selectedId?: string;
  destinationId: string;
  points: TerreoPoint[];
  example: boolean;
  position: WalkingPosition | null;
  followRoute: boolean;
  onSelect: (location: CampusLocation) => void;
};

export function FloorMap({ locations, selectedId, destinationId, points, example, position, followRoute, onSelect }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [walk, setWalk] = useState({ path: "", run: 0, expanded: false });
  const start = points[0];
  const next = points[1];
  const end = points.at(-1);
  const viewBox = `${mapBounds.x} ${mapBounds.y} ${mapBounds.width} ${mapBounds.height}`;
  const line = points.map(({ x, y }) => `${x},${y}`).join(" ");
  const path = line ? `M ${line}` : "";
  const marker = position ?? start;
  const direction = start && next && (!position || followRoute) ? walkingHeading(start, next) : position?.heading ?? -90;
  const canSimulate = points.length > 1 && !position;
  const routeStatus = position ? "Posição aproximada pelo GPS" : example ? "Percurso ilustrativo" : start ? "Rota selecionada" : "Planta esquemática";

  function simulate(isExpanded: boolean) {
    setWalk((current) => ({ path, run: current.run + 1, expanded: isExpanded }));
  }

  function openMap() {
    setZoom(1);
    setExpanded(true);
    dialog.current?.showModal();
  }

  function renderPlan(isExpanded: boolean) {
    const playing = canSimulate && walk.path === path && walk.expanded === isExpanded;

    return <div className="floor-map-plan" style={isExpanded ? { width: `${zoom * 100}%`, maxWidth: `${zoom * 26}rem` } : undefined}>
      <Image src={floorMapImage} alt="" fill sizes="(max-width: 32rem) 100vw, 650px" />
      {start && end && next ? <svg className="floor-map-overlay" viewBox={viewBox} aria-hidden="true">
        <polyline className="floor-route-outline" points={line} />
        <polyline className="floor-route-line" points={line} />
        <circle className="floor-route-end" cx={end.x} cy={end.y} r="8" />
      </svg> : null}
      {locations.map((location) => {
        if (!location.svgCoords) return null;
        const { x, y } = location.svgCoords;
        return <button
          key={location.id}
          type="button"
          className="floor-place"
          style={{ left: `${(x - mapBounds.x) / mapBounds.width * 100}%`, top: `${(y - mapBounds.y) / mapBounds.height * 100}%` }}
          data-kind={location.svgPinType}
          data-destination={location.id === destinationId ? "true" : undefined}
          aria-current={selectedId === location.id ? "true" : undefined}
          aria-label={`Selecionar ${location.name}`}
          title={location.name}
          onClick={() => onSelect(location)}
        >{blockLabels[location.id] ?? location.name}</button>;
      })}
      {marker ? <svg className="floor-map-overlay floor-position-overlay" viewBox={viewBox} aria-hidden="true">
        <g transform={`translate(${marker.x} ${marker.y}) rotate(${direction})`} className={playing ? "floor-position-idle is-playing" : "floor-position-idle"}>
          <circle r="15" className="floor-position-halo" />
          <path d="M13 0 -9 -9 -5 0 -9 9Z" className="floor-position-arrow" />
        </g>
        {playing ? <g className="floor-position-moving" key={walk.run}>
          <circle r="15" className="floor-position-halo" />
          <path d="M13 0 -9 -9 -5 0 -9 9Z" className="floor-position-arrow" />
          <animateMotion
            path={path}
            rotate="auto"
            dur="8s"
            begin="indefinite"
            fill="freeze"
            ref={startWalkAnimation}
          />
        </g> : null}
      </svg> : null}
      {!locations.length ? <p className="floor-map-empty">Nenhum local neste prédio e andar.</p> : null}
    </div>;
  }

  return <div className="floor-map">
    <div className="floor-map-toolbar">
      <span className="floor-map-status">{routeStatus}</span>
      <button type="button" className="secondary" onClick={openMap}><Maximize2 size={17} aria-hidden="true" /> Ampliar mapa</button>
    </div>
    <div className="floor-map-preview" role="group" aria-label="Prévia da planta interna do térreo">{renderPlan(false)}</div>
    {canSimulate ? <div className="floor-map-footer">
      <button type="button" className="secondary floor-simulate" onClick={() => simulate(false)}>Simular caminhada</button>
    </div> : null}
    <dialog className="floor-map-dialog" ref={dialog} aria-labelledby="floor-map-dialog-title" onClose={() => setExpanded(false)}>
      <div className="floor-map-dialog-header">
        <div><h2 id="floor-map-dialog-title">Planta do térreo</h2><p>{routeStatus}</p></div>
        <button type="button" className="secondary floor-map-icon" aria-label="Fechar mapa" onClick={() => dialog.current?.close()}>
          <X size={21} aria-hidden="true" />
        </button>
      </div>
      <div className="floor-map-scroll" role="region" aria-label="Planta ampliada. Role para mover o mapa." tabIndex={0}>
        {expanded ? renderPlan(true) : null}
      </div>
      <div className="floor-map-toolbar floor-map-dialog-controls">
        <div className="floor-map-zoom" role="group" aria-label="Zoom do mapa">
          <button type="button" className="secondary floor-map-icon" aria-label="Diminuir zoom" disabled={zoom === 1} onClick={() => setZoom((level) => Math.max(1, level - .5))}>
            <Minus size={19} aria-hidden="true" />
          </button>
          <span aria-live="polite">{zoom * 100}%</span>
          <button type="button" className="secondary floor-map-icon" aria-label="Aumentar zoom" disabled={zoom === 2.5} onClick={() => setZoom((level) => Math.min(2.5, level + .5))}>
            <Plus size={19} aria-hidden="true" />
          </button>
        </div>
        {canSimulate ? <button type="button" className="secondary floor-simulate" onClick={() => simulate(true)}>Simular caminhada</button> : null}
      </div>
    </dialog>
  </div>;
}
