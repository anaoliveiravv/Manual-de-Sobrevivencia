export type TerreoPoint = { x: number; y: number };
type MapPlace = {
  label: string;
  point: TerreoPoint;
  access: string;
  align?: "left" | "above" | "below";
};

export const terreoMapBounds = { width: 634, height: 1132 };
const point = (x: number, y: number): TerreoPoint => ({ x, y });

// Marker positions are traced from the supplied reference. Access nodes mark
// the corridor side of the doors, independently of the label inside each room.
export const terreoPlaces: Record<string, MapPlace> = {
  "entrada-rua": { label: "Entrada Rua", point: point(131, 181), access: "rua", align: "left" },
  "entrada-estacionamento": { label: "Entrada Estacionamento", point: point(386, 182), access: "entrada-leste" },
  "estatua-pensador": { label: "Estátua Pensador", point: point(258, 122), access: "estatua", align: "above" },
  "patio-pensador": { label: "Pátio Pensador", point: point(249, 195), access: "patio", align: "above" },
  apoio: { label: "Posso Ajudar", point: point(126, 242), access: "apoio" },
  "loja-1": { label: "Loja", point: point(207, 352), access: "loja-1", align: "left" },
  auditorio: { label: "Auditório", point: point(313, 352), access: "auditorio" },
  "wc-1": { label: "WC", point: point(201, 431), access: "wc-1", align: "left" },
  "central-atendimento": { label: "Central de Atendimento", point: point(308, 431), access: "caa" },
  "loja-2": { label: "Loja", point: point(204, 509), access: "loja-2", align: "left" },
  banco: { label: "Banco", point: point(308, 488), access: "banco" },
  matriculas: { label: "Central de Matrícula", point: point(308, 545), access: "matriculas" },
  estacionamento: { label: "Estacionamento", point: point(508, 386), access: "estacionamento", align: "below" },
  "rampa-corredor": { label: "Rampa", point: point(168, 602), access: "rampa-corredor" },
  "cafe-cb": { label: "Café (CB to Go)", point: point(300, 652), access: "cafe" },
  "escada-biblioteca": { label: "Escada Biblioteca (Subsolo)", point: point(300, 700), access: "escada-biblioteca" },
  "rampa-quadra": { label: "Rampa", point: point(260, 815), access: "rampa-quadra" },
  "ginasio-quadra": { label: "Ginásio / Quadra", point: point(361, 803), access: "quadra" },
  "wc-2": { label: "WC", point: point(178, 920), access: "wc-2", align: "left" },
  "escada-saida": { label: "Escada Saída Subsolo", point: point(164, 980), access: "escada-saida", align: "left" },
  "praca-bacuri": { label: "Praça do Bacuri", point: point(342, 978), access: "praca" },
  "sala-cix": { label: "Sala CIX", point: point(188, 1042), access: "cix" },
};

export const terreoLandmarks = [
  { id: "patio-pensador", name: "Pátio Pensador", location: "Térreo · entre as entradas do campus" },
  { id: "estacionamento", name: "Estacionamento", location: "Térreo · lateral leste do campus" },
  { id: "rampa-corredor", name: "Rampa do corredor", location: "Térreo · próxima à Central de Matrícula" },
  { id: "rampa-quadra", name: "Rampa do ginásio", location: "Térreo · acesso à quadra" },
  { id: "escada-biblioteca", name: "Escada da Biblioteca", location: "Térreo · ao lado do Café CB, com acesso ao Subsolo" },
  { id: "escada-saida", name: "Escada Saída Subsolo", location: "Térreo · corredor próximo à Sala CIX" },
  { id: "praca-bacuri", name: "Praça do Bacuri", location: "Térreo · após o ginásio" },
];

export function getTerreoAccess(id: string) {
  return terreoPlaces[id]?.access ?? (id === "biblioteca" ? "escada-biblioteca" : undefined);
}

type WalkNode = readonly [id: string, x: number, y: number];
type Walkway = { nodes: readonly WalkNode[]; corridor?: true };

// Demonstrative paths traced in open circulation or on the corridor side of
// an access. These are not field-verified and stop at doors and stairs.
export const terreoWalkways: Walkway[] = [
  { corridor: true, nodes: [["rua", 131, 181], ["entrada-oeste", 170, 181], ["patio-oeste", 170, 200], ["patio", 249, 195], ["patio-leste", 342, 199], ["patio-saida-leste", 342, 182], ["entrada-leste", 386, 182], ["estacionamento", 467, 194]] },
  { nodes: [["patio", 249, 195], ["estatua", 258, 122]] },
  { nodes: [["patio-oeste", 170, 200], ["apoio", 165, 242]] },
  { corridor: true, nodes: [["patio", 249, 195], ["abertura", 246, 311], ["oeste-topo", 224, 321], ["oeste-352", 224, 352], ["oeste-392", 224, 392], ["oeste-431", 224, 431], ["oeste-484", 224, 484], ["oeste-509", 224, 509], ["oeste-574", 224, 574], ["sul-620", 221, 620], ["sul-718", 221, 718], ["sul-809", 214, 809], ["sul-900", 232, 900], ["sul-920", 232, 920], ["sul-980", 232, 980], ["cix-acesso", 239, 1020], ["cix", 232, 1030]] },
  { corridor: true, nodes: [["abertura", 246, 311], ["leste-topo", 270, 321], ["leste-352", 271, 352], ["leste-392", 270, 392], ["leste-431", 269, 431], ["leste-484", 270, 484], ["leste-545", 271, 545], ["leste-574", 271, 574], ["leste-615", 274, 615], ["cafe-acesso", 288, 631], ["cafe", 300, 652], ["escada-biblioteca", 300, 700], ["sul-718", 221, 718]] },
  { corridor: true, nodes: [["oeste-392", 224, 392], ["leste-392", 270, 392]] },
  { corridor: true, nodes: [["oeste-484", 224, 484], ["leste-484", 270, 484]] },
  { corridor: true, nodes: [["oeste-574", 224, 574], ["leste-574", 271, 574]] },
  { nodes: [["oeste-352", 224, 352], ["loja-1", 216, 352]] },
  { nodes: [["leste-352", 271, 352], ["auditorio", 280, 352]] },
  { nodes: [["oeste-431", 224, 431], ["wc-1", 216, 431]] },
  { nodes: [["leste-431", 269, 431], ["caa", 281, 431]] },
  { nodes: [["oeste-509", 224, 509], ["loja-2", 216, 509]] },
  { nodes: [["leste-484", 270, 484], ["banco", 277, 488]] },
  { nodes: [["leste-545", 271, 545], ["matriculas", 282, 545]] },
  { nodes: [["oeste-574", 224, 574], ["rampa-corredor", 175, 589]] },
  { corridor: true, nodes: [["oeste-574", 224, 574], ["rampa-corredor", 175, 589], ["rampa-acesso-sul", 190, 610], ["sul-620", 221, 620], ["sul-718", 221, 718]] },
  { nodes: [["sul-809", 214, 809], ["contorno-escada", 214, 837], ["rampa-oeste", 245, 837], ["rampa-quadra", 245, 809], ["quadra", 281, 809]] },
  { nodes: [["sul-920", 232, 920], ["wc-2", 217, 920]] },
  { nodes: [["sul-980", 232, 980], ["escada-saida", 217, 980]] },
  { nodes: [["sul-980", 232, 980], ["praca-acesso", 249, 929], ["praca", 309, 937]] },
];
