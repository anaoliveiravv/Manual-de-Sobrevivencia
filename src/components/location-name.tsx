"use client";
import { useLanguage } from "@/components/language-selector";

const names: Record<string, [string, string]> = {
  apoio: ["Student Support", "Apoyo al Estudiante"], matriculas: ["Enrollment Office", "Oficina de Matrículas"],
  "central-atendimento": ["Student Service Center (CAA)", "Centro de Atención al Estudiante (CAA)"], biblioteca: ["University Library", "Biblioteca Universitaria"],
  financeiro: ["Finance Office (CAA and Portal)", "Oficina Financiera (CAA y Portal)"], coordenacoes: ["Course Coordination Office", "Secretaría de Coordinación de Cursos"],
  estagio: ["Internship Center", "Centro de Prácticas"], nadd: ["NADD and Student Psychological Support", "NADD y Apoyo Psicológico al Estudiante"],
  "achados-perdidos": ["Lost and Found & Campus Security", "Objetos Perdidos y Seguridad"], "entrada-rua": ["Main Entrance (Anapurus Street)", "Entrada Principal (calle Anapurus)"],
  "entrada-estacionamento": ["Parking Entrance", "Entrada del Estacionamiento"], "estatua-pensador": ["The Thinker Statue", "Estatua del Pensador"],
  auditorio: ["Auditorium", "Auditorio"], banco: ["Bank (Santander / Banco24Horas)", "Banco (Santander / Banco24Horas)"],
  "cafe-cb": ["Café (CB to Go)", "Cafetería (CB to Go)"], "ginasio-quadra": ["Gym / Sports Court", "Gimnasio / Cancha Polideportiva"],
  "loja-1": ["Store 1 (Convenience / Services)", "Tienda 1 (Conveniencia / Servicios)"], "loja-2": ["Store 2 (Convenience / Services)", "Tienda 2 (Conveniencia / Servicios)"],
  "wc-1": ["Restroom (WC 1)", "Baño (WC 1)"], "wc-2": ["Restroom (WC 2)", "Baño (WC 2)"], "sala-cix": ["CIX Room", "Sala CIX"],
  emergencia: ["Emergency Support (Urgent Care)", "Apoyo de Emergencia (Atención Urgente)"], ouvidoria: ["Ombuds Office", "Defensoría"],
  "salas-exemplo": ["Classrooms", "Aulas"], "banheiros-exemplo": ["Restrooms and access", "Baños y accesos"],
  "patio-pensador": ["Thinker Courtyard", "Patio del Pensador"], estacionamento: ["Parking", "Estacionamiento"],
  "rampa-corredor": ["Hallway Ramp", "Rampa del Pasillo"], "rampa-quadra": ["Gym Ramp", "Rampa del Gimnasio"],
  "escada-biblioteca": ["Library Stairs", "Escalera de la Biblioteca"], "escada-saida": ["Basement Exit Stairs", "Escalera de Salida del Sótano"], "praca-bacuri": ["Bacuri Square", "Plaza del Bacuri"],
};
export function translatedLocationName(id: string, fallback: string, language: string) {
  return language === "en" ? names[id]?.[0] ?? fallback : language === "es" ? names[id]?.[1] ?? fallback : fallback;
}
export function LocationName({ id, name }: { id: string; name: string }) {
  return translatedLocationName(id, name, useLanguage());
}
