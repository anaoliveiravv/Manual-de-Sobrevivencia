"use client";

import Image from "next/image";
import Link from "next/link";
import { Bot, Map, Send, UserRound } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { getLocation, getLocations, serviceAssociations } from "@/data/catalog";
import { getTerreoAccess } from "@/data/terreo-map";
import { calculateTerreoRoute } from "@/lib/terreo-routing";
import { normalize } from "@/lib/search";

type Message = { id: number; role: "assistant" | "user"; text: string; locationId?: string; routeAvailable?: boolean };

const stopWords = new Set(["a", "ao", "aos", "as", "como", "com", "da", "das", "de", "do", "dos", "e", "em", "eu", "faco", "fica", "ir", "me", "na", "nas", "no", "nos", "onde", "o", "para", "por", "preciso", "qual", "quero", "que", "um", "uma", "voce"]);

function answerCampusQuestion(question: string): { text: string; locationId?: string; routeAvailable?: boolean } {
  const query = normalize(question);
  const words = query.split(" ").filter((word) => word.length > 2 && !stopWords.has(word));
  const locations = getLocations().filter((place) => place.verificationStatus !== "demo");
  const serviceMatches = serviceAssociations.filter(({ verified, phrases }) => verified && phrases.some((phrase) => {
    const normalizedPhrase = normalize(phrase);
    return query.includes(normalizedPhrase) || normalizedPhrase.split(" ").some((word) => word.length > 3 && words.includes(word));
  }));

  const ranked = locations.map((place) => {
    const corpus = normalize([
      place.name, place.description, place.location, place.building, place.floor,
      ...place.keywords, ...(place.services ?? []), ...(place.referencePoints ?? []),
      ...(place.faq ?? []).flatMap(({ question: faqQuestion, answer }) => [faqQuestion, answer]),
    ].join(" "));
    const name = normalize(place.name);
    const keywords = normalize(place.keywords.join(" "));
    const services = normalize((place.services ?? []).join(" "));
    let score = serviceMatches.some(({ locationId }) => locationId === place.id) ? 20 : 0;
    if (query.includes(name)) score += 12;
    for (const word of words) {
      if (name.includes(word)) score += 5;
      else if (keywords.includes(word)) score += 4;
      else if (services.includes(word)) score += 2;
      else if (corpus.includes(word)) score += 1;
    }
    return { place, score };
  }).sort((a, b) => b.score - a.score);

  const result = ranked[0];
  if (!result || result.score < 4) return {
    text: "Não encontrei um local relacionado a essa dúvida nas informações cadastradas. Tente buscar pelo serviço, como matrícula, boleto, estágio ou biblioteca.",
  };

  const { place } = result;
  const queryWords = new Set(words);
  const faq = place.faq?.map((item) => ({
    ...item,
    score: normalize(`${item.question} ${item.answer}`).split(" ").filter((word) => queryWords.has(word)).length,
  })).sort((a, b) => b.score - a.score)[0];
  const answer = faq && faq.score >= 2 ? faq.answer : place.description;
  const address = place.location || [place.building, place.floor].filter(Boolean).join(" · ");
  const routeAvailable = Boolean(getTerreoAccess(place.id) && calculateTerreoRoute("entrada-rua", place.id, locations));
  const statusNote = place.verificationStatus === "pending"
    ? " A localização ainda aguarda confirmação; confirme com o Apoio ao Aluno antes de ir."
    : "";

  return {
    text: [answer, address ? `Localização: ${address}.` : "", statusNote.trim()].filter(Boolean).join(" "),
    locationId: place.id,
    routeAvailable,
  };
}

export function CampusAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, role: "assistant", text: "Olá! Posso ajudar você a encontrar salas, setores e serviços. O que você precisa resolver?" },
  ]);
  const [question, setQuestion] = useState("");
  const nextId = useRef(1);
  const messagesEnd = useRef<HTMLDivElement>(null);

  useEffect(() => messagesEnd.current?.scrollIntoView({ behavior: "smooth", block: "end" }), [messages]);

  function submitQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = question.trim();
    if (!value) return;
    const answer = answerCampusQuestion(value);
    setMessages((current) => [
      ...current,
      { id: nextId.current++, role: "user", text: value },
      { id: nextId.current++, role: "assistant", text: answer.text, locationId: answer.locationId, routeAvailable: answer.routeAvailable },
    ]);
    setQuestion("");
  }

  return <div className="wrap page assistant-page">
    <header className="page-intro assistant-intro">
      <div className="assistant-avatar"><Bot size={22} aria-hidden="true" /></div>
      <div><h1>Assistente CEUMA</h1><p>Encontre um local ou tire uma dúvida sobre o campus.</p></div>
    </header>
    <section className="assistant-chat" aria-label="Conversa com o assistente">
      <div className="assistant-messages" aria-live="polite">
        {messages.map((message) => {
          const place = message.locationId ? getLocation(message.locationId) : undefined;
          return <article key={message.id} className={`assistant-message assistant-message-${message.role}`}>
            <span className="assistant-message-icon" aria-hidden="true">
              {message.role === "assistant" ? <Bot size={17} /> : <UserRound size={17} />}
            </span>
            <div className="assistant-bubble">
              <p>{message.text}</p>
              {place ? <div className="assistant-place-card">
                {place.image ? <Image src={place.image} alt={place.imageAlt ?? place.name} width={320} height={150} className="assistant-place-photo" /> : null}
                <strong>{place.name}</strong>
                <div className="assistant-place-actions">
                  <Link className="primary" href={`/mapa?local=${encodeURIComponent(place.id)}`}>
                    <Map size={16} aria-hidden="true" /> Mostrar no mapa
                  </Link>
                  <Link className="text-link" href={`/locais/${place.id}`}>Mais informações</Link>
                </div>
                {message.routeAvailable === false ? <small>O mapa abre neste local; ainda não há um caminho cadastrado para ele.</small> : null}
              </div> : null}
            </div>
          </article>;
        })}
      </div>
      <div ref={messagesEnd} />
      <form className="assistant-composer" onSubmit={submitQuestion}>
        <label htmlFor="assistant-question" className="sr-only">Sua dúvida</label>
        <input id="assistant-question" value={question} onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ex.: onde resolvo minha matrícula?" autoComplete="off" />
        <button type="submit" className="primary" aria-label="Enviar pergunta" disabled={!question.trim()}>
          <Send size={18} aria-hidden="true" />
        </button>
      </form>
      <p className="assistant-memory-note">Esta conversa fica apenas nesta tela e é apagada quando você sair.</p>
    </section>
  </div>;
}
