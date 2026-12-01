import type { LatLng } from "@/data/campus-geo";

export type CampusNode = {
  id: string;
  label: string;
  building: string;
  floor: string;
  kind: "entrance" | "corridor" | "room" | "stairs" | "elevator" | "ramp";
  position: LatLng;
};

export type CampusConnection = {
  from: string;
  to: string;
  meters: number;
  accessible: boolean;
  instruction: string;
};

/**
 * Demonstration-only graph. Positions and connections below are invented UI
 * samples and must be replaced with field-verified campus paths before use as
 * real directions.
 */
export const campusNodes: CampusNode[] = [
  { id: "entrada", label: "Entrada principal", building: "Área externa", floor: "Térreo", kind: "entrance", position: [-2.50273, -44.28569] },
  { id: "patio", label: "Pátio central", building: "Área comum", floor: "Térreo", kind: "corridor", position: [-2.50257, -44.28546] },
  { id: "bloco-iii", label: "Bloco III", building: "Bloco III", floor: "Térreo", kind: "corridor", position: [-2.50239, -44.28531] },
  { id: "escada-iii", label: "Escada do Bloco III", building: "Bloco III", floor: "Térreo", kind: "stairs", position: [-2.50225, -44.28513] },
  { id: "elevador-iii", label: "Elevador do Bloco III", building: "Bloco III", floor: "Térreo", kind: "elevator", position: [-2.50221, -44.28516] },
  { id: "rampa-iii", label: "Rampa do Bloco III", building: "Bloco III", floor: "Térreo", kind: "ramp", position: [-2.50217, -44.28519] },
  { id: "andar-3", label: "Hall do 3º andar", building: "Bloco III", floor: "3º andar", kind: "corridor", position: [-2.50212, -44.28504] },
  { id: "lab-info", label: "Laboratório de Informática", building: "Bloco III", floor: "3º andar", kind: "room", position: [-2.50202, -44.28493] },
  { id: "apoio", label: "Apoio ao Aluno", building: "Bloco I", floor: "Térreo", kind: "room", position: [-2.50243, -44.28562] },
];

export const campusConnections: CampusConnection[] = [
  { from: "entrada", to: "patio", meters: 32, accessible: true, instruction: "Siga pela passagem até o pátio central." },
  { from: "patio", to: "bloco-iii", meters: 28, accessible: true, instruction: "Continue em direção ao Bloco III." },
  { from: "bloco-iii", to: "escada-iii", meters: 22, accessible: false, instruction: "Entre no Bloco III e siga até a escada." },
  { from: "escada-iii", to: "andar-3", meters: 54, accessible: false, instruction: "Suba pela escada até o terceiro andar." },
  { from: "bloco-iii", to: "elevador-iii", meters: 18, accessible: true, instruction: "Siga até o elevador do Bloco III." },
  { from: "elevador-iii", to: "andar-3", meters: 68, accessible: true, instruction: "Use o elevador até o terceiro andar." },
  { from: "bloco-iii", to: "rampa-iii", meters: 24, accessible: true, instruction: "Siga pela rampa de acesso." },
  { from: "rampa-iii", to: "andar-3", meters: 96, accessible: true, instruction: "Continue pela rampa até o terceiro andar." },
  { from: "andar-3", to: "lab-info", meters: 16, accessible: true, instruction: "No hall, siga até o Laboratório de Informática." },
  { from: "patio", to: "apoio", meters: 24, accessible: true, instruction: "Siga até o Apoio ao Aluno." },
];

export const destinationIds = ["lab-info", "apoio", "patio"];
