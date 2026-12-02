"use client";

import Image from "next/image";
import { Maximize2, Minus, Plus, X } from "lucide-react";
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import floorMapImage from "@/assets/planta-terreo.svg";
import { terreoMapBounds, terreoPlaces, type TerreoPoint } from "@/data/terreo-map";
import type { CampusLocation } from "@/data/catalog";
import { useLanguage } from "@/components/language-selector";
import { translatedLocationName } from "@/components/location-name";

const { width, height } = terreoMapBounds;
const viewBox = `0 0 ${width} ${height}`;
const maxZoom = 2.5;

export type WalkingPosition = TerreoPoint & { heading: number };

export function walkingHeading(from: TerreoPoint, to: TerreoPoint) {
  return Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI;
}

function boundedZoom(zoom: number) {
  return Math.max(1, Math.min(maxZoom, zoom));
}

function enablePinch(viewport: HTMLDivElement, setZoom: Dispatch<SetStateAction<number>>) {
  let lastDistance = 0;

  function pinch(event: TouchEvent) {
    if (event.touches.length !== 2) {
      lastDistance = 0;
      return;
    }
    if (event.cancelable) event.preventDefault();
    const [a, b] = Array.from(event.touches);
    const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    if (lastDistance && distance) {
      const ratio = distance / lastDistance;
      setZoom((zoom) => boundedZoom(zoom * ratio));
    }
    lastDistance = distance;
  }

  function reset() {
    lastDistance = 0;
  }

  viewport.addEventListener("touchstart", pinch, { passive: false });
  viewport.addEventListener("touchmove", pinch, { passive: false });
  viewport.addEventListener("touchend", reset);
  viewport.addEventListener("touchcancel", reset);
  return () => {
    viewport.removeEventListener("touchstart", pinch);
    viewport.removeEventListener("touchmove", pinch);
    viewport.removeEventListener("touchend", reset);
    viewport.removeEventListener("touchcancel", reset);
  };
}

type Props = {
  locations: CampusLocation[];
  selectedId?: string;
  destinationId?: string;
  destinationName?: string;
  points?: TerreoPoint[];
  largeLabels?: boolean;
  position: WalkingPosition | null;
  onSelect: (id: string) => void;
};

export function FloorMap({ locations, selectedId, destinationId, destinationName, points, largeLabels, position, onSelect }: Props) {
  const language = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const enlarged = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [previewZoom, setPreviewZoom] = useState(1);
  const [dialogZoom, setDialogZoom] = useState(1);
  const start = points?.[0];
  const next = points?.[1];
  const line = points?.map(({ x, y }) => `${x},${y}`).join(" ");
  const markerId = destinationId === "biblioteca" ? "escada-biblioteca" : destinationId;
  const destinationPoint = markerId ? terreoPlaces[markerId]?.point : undefined;
  const selectedPoint = selectedId ? terreoPlaces[selectedId]?.point : undefined;
  const arrow = position ?? (start && next ? { ...start, heading: walkingHeading(start, next) } : null);
  const routeStatus = next ? "Rota demonstrativa"
    : position ? "Posição aproximada pelo GPS" : "Planta do térreo";

  useEffect(() => {
    const previewViewport = preview.current;
    const dialogViewport = enlarged.current;
    if (!previewViewport || !dialogViewport) return;
    const detachPreview = enablePinch(previewViewport, setPreviewZoom);
    const detachDialog = enablePinch(dialogViewport, setDialogZoom);
    return () => { detachPreview(); detachDialog(); };
  }, []);

  useEffect(() => {
    if (!selectedPoint) return;
    for (const viewport of [preview.current, expanded ? enlarged.current : null]) {
      const plan = viewport?.firstElementChild;
      if (!viewport || !plan) continue;
      const planRect = plan.getBoundingClientRect();
      const viewportRect = viewport.getBoundingClientRect();
      const x = planRect.left - viewportRect.left + selectedPoint.x / width * planRect.width;
      const y = planRect.top - viewportRect.top + selectedPoint.y / height * planRect.height;
      if (y < 24 || y > viewport.clientHeight - 24) viewport.scrollTop += y - viewport.clientHeight / 2;
      if (x < 24 || x > viewport.clientWidth - 24) viewport.scrollLeft += x - viewport.clientWidth / 2;
    }
  }, [selectedPoint, expanded]);

  function openMap() {
    setDialogZoom(1);
    setExpanded(true);
    dialog.current?.showModal();
  }

  function renderPlan(zoom: number) {
    return <div className="floor-map-plan" style={{ width: `${zoom * 100}%`, maxWidth: `calc(${zoom} * var(--floor-plan-width, 30rem))` }}>
      <Image src={floorMapImage} alt="" fill sizes="(max-width: 32rem) 100vw, 650px" />
      {next ? <svg className="floor-map-overlay" viewBox={viewBox} aria-hidden="true">
        <polyline className="floor-route-outline" points={line} />
        <polyline className="floor-route-line" points={line} />
      </svg> : null}
      {locations.map((location) => {
        const place = terreoPlaces[location.id];
        if (!place) return null;
        const { point: { x, y }, align, label } = place;
        return <button
          key={location.id}
          type="button"
          className="floor-place"
          style={{ left: `${x / width * 100}%`, top: `${y / height * 100}%` }}
          data-align={align}
          data-kind={location.svgPinType}
          aria-current={selectedId === location.id ? "true" : undefined}
          aria-label={`Selecionar ${location.name}`}
          title={location.name}
          onClick={() => onSelect(location.id)}
        ><span className="floor-place-label">{translatedLocationName(location.id, label, language)}</span></button>;
      })}
      {arrow || destinationPoint ? <svg className="floor-map-overlay floor-position-overlay" viewBox={viewBox} aria-hidden="true">
        {destinationPoint ? <g transform={`translate(${destinationPoint.x} ${destinationPoint.y})`}>
          <path className="floor-route-end" d="M0 3c-3-4-11-11-11-18a11 11 0 1 1 22 0C11-8 3-1 0 3Z" />
          <circle cy="-15" r="3.3" fill="white" />
        </g> : null}
        {arrow ? <g className={position ? "floor-position-marker" : undefined} style={{ transform: `translate(${arrow.x}px, ${arrow.y}px)` }}>
          <path d="M14 0 -10 -9 -5 0 -10 9Z" className="floor-position-arrow" transform={`rotate(${arrow.heading})`} />
        </g> : null}
      </svg> : null}
    </div>;
  }

  return <div className={`floor-map${largeLabels ? " floor-map-large-labels" : ""}`}>
    <div className="floor-map-toolbar">
      <div className="floor-map-caption" role="status">
        <strong>{routeStatus}</strong>
        {destinationName ? <small>{destinationName}</small> : null}
      </div>
      <button type="button" className="secondary" onClick={openMap}><Maximize2 size={17} aria-hidden="true" /> Ampliar mapa</button>
    </div>
    <div className="floor-map-preview" ref={preview} role="region" aria-label="Planta do térreo. Deslize para mover o mapa e use dois dedos para ampliar." tabIndex={0}>
      {renderPlan(previewZoom)}
    </div>
    <dialog className="floor-map-dialog" ref={dialog} aria-labelledby="floor-map-dialog-title" onClose={() => setExpanded(false)}>
      <div className="floor-map-dialog-header">
        <div><h2 id="floor-map-dialog-title">Planta do térreo</h2><p role="status">{routeStatus}{destinationName ? ` · ${destinationName}` : ""}</p></div>
        <button type="button" className="secondary floor-map-icon" aria-label="Fechar mapa" onClick={() => dialog.current?.close()}>
          <X size={21} aria-hidden="true" />
        </button>
      </div>
      <div className="floor-map-scroll" ref={enlarged} role="region" aria-label="Planta ampliada. Deslize para mover o mapa." tabIndex={0}>
        {expanded ? renderPlan(dialogZoom) : null}
      </div>
      <div className="floor-map-toolbar floor-map-dialog-controls">
        <div className="floor-map-zoom" role="group" aria-label="Zoom do mapa">
          <button type="button" className="secondary floor-map-icon" aria-label="Diminuir zoom" disabled={dialogZoom === 1} onClick={() => setDialogZoom((level) => boundedZoom(level - .5))}>
            <Minus size={19} aria-hidden="true" />
          </button>
          <span aria-live="polite">{Math.round(dialogZoom * 100)}%</span>
          <button type="button" className="secondary floor-map-icon" aria-label="Aumentar zoom" disabled={dialogZoom === maxZoom} onClick={() => setDialogZoom((level) => boundedZoom(level + .5))}>
            <Plus size={19} aria-hidden="true" />
          </button>
        </div>
      </div>
    </dialog>
  </div>;
}
