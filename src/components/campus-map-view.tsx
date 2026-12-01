"use client";

import "leaflet/dist/leaflet.css";
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import { ZoomIn, ZoomOut } from "lucide-react";
import { campusCenter } from "@/data/campus-geo";
import { campusNodes } from "@/data/campus-navigation";

function MapControls() {
  const map = useMap();
  return <div className="campus-zoom" aria-label="Controles do mapa">
    <button type="button" aria-label="Aumentar zoom" onClick={() => map.zoomIn()}><ZoomIn size={18} /></button>
    <button type="button" aria-label="Diminuir zoom" onClick={() => map.zoomOut()}><ZoomOut size={18} /></button>
  </div>;
}

export function CampusMapView({ floor, origin, destination, routeNodeIds, routePositions }: {
  floor: string;
  origin: string;
  destination: string;
  routeNodeIds: Set<string>;
  routePositions: [number, number][];
}) {
  return <MapContainer center={campusCenter} zoom={18} scrollWheelZoom className="leaflet-campus-map">
    <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    {routePositions.length > 1 ? <Polyline positions={routePositions} pathOptions={{ color: "#f0a51b", weight: 7, opacity: .92, lineCap: "round", lineJoin: "round" }} /> : null}
    {campusNodes.filter((node) => (floor === "Todos os andares" || floor === node.floor) && (routeNodeIds.has(node.id) || node.id === origin || node.id === destination)).map((node) => {
      const isOrigin = node.id === origin;
      const isDestination = node.id === destination;
      return <CircleMarker key={node.id} center={node.position} radius={isOrigin || isDestination ? 9 : 6}
        pathOptions={{ color: "#fff", weight: 3, fillColor: isOrigin ? "#0b7a55" : isDestination ? "#c33d36" : "#06477a", fillOpacity: 1 }}>
        <Tooltip direction="top" offset={[0, -7]}>{node.label} · {node.floor}</Tooltip>
      </CircleMarker>;
    })}
    <MapControls />
  </MapContainer>;
}
