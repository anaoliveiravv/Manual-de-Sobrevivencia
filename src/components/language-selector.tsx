"use client";

import { useSyncExternalStore } from "react";
import { Globe } from "lucide-react";

function subscribe(callback: () => void) {
  window.addEventListener("language-change", callback);
  window.addEventListener("storage", callback);
  return () => { window.removeEventListener("language-change", callback); window.removeEventListener("storage", callback); };
}

export function useLanguage() {
  return useSyncExternalStore(subscribe, () => localStorage.getItem("language") || "pt-BR", () => "pt-BR");
}
export function useEnglish() { return useLanguage() === "en"; }

export function LanguageSelector() {
  const language = useLanguage();
  return <details className="language-menu"><summary className="language-control" aria-label="Idioma / Language / Idioma"><Globe size={20} aria-hidden="true" /></summary>
    <div className="language-options">{[["pt-BR", "Português"], ["en", "English"], ["es", "Español"]].map(([code, label]) =>
      <button key={code} type="button" aria-pressed={language === code} onClick={(event) => {
        localStorage.setItem("language", code);
        window.dispatchEvent(new Event("language-change"));
        event.currentTarget.closest("details")?.removeAttribute("open");
      }}>{label}</button>)}</div>
  </details>;
}
