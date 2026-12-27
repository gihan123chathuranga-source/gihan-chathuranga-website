"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Globe } from "lucide-react";

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate?: {
        TranslateElement?: new (
          options: Record<string, unknown>,
          elementId: string
        ) => unknown;
      };
    };
  }
}

const languages = [
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "si", label: "සිංහල", flag: "🇱🇰" },
  { code: "ta", label: "தமிழ்", flag: "🇱🇰" },
  { code: "ja", label: "日本語", flag: "🇯🇵" },
];

export default function GoogleTranslate() {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = document.getElementById("google_translate_element");

    const initialize = () => {
      const TranslateElement = window.google?.translate?.TranslateElement;
      const target = document.getElementById("google_translate_element");

      if (!TranslateElement || !target || target.dataset.initialized === "true") {
        return;
      }

      new TranslateElement(
        {
          pageLanguage: "en",
          includedLanguages: "en,si,ta,ja",
          autoDisplay: false,
          layout: 0,
        },
        "google_translate_element"
      );

      target.dataset.initialized = "true";
    };

    window.googleTranslateElementInit = initialize;

    if (window.google?.translate?.TranslateElement) {
      initialize();
    } else if (!document.getElementById("google-translate-script")) {
      const script = document.createElement("script");
      script.id = "google-translate-script";
      script.src =
        "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
    }

    const observer = new MutationObserver(() => {
      const select = document.querySelector<HTMLSelectElement>(".goog-te-combo");
      if (select) setReady(true);
    });

    if (mount) observer.observe(mount, { childList: true, subtree: true });

    const existingSelect = document.querySelector<HTMLSelectElement>(".goog-te-combo");
    if (existingSelect) setReady(true);

    return () => {
      observer.disconnect();
      delete window.googleTranslateElementInit;
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const closeOnOutsideClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const chooseLanguage = (languageCode: string) => {
    const select = document.querySelector<HTMLSelectElement>(".goog-te-combo");

    if (!select) return;

    select.value = languageCode;
    select.dispatchEvent(new Event("change", { bubbles: true }));
    setOpen(false);
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label="Select website language"
        className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-card/80 px-3 text-sm font-medium text-ink shadow-sm transition hover:border-accent/50 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Globe size={16} className="text-accent" aria-hidden="true" />
        <span>Language</span>
        <ChevronDown
          size={14}
          className={`text-muted transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Choose language"
          className="absolute right-0 top-full z-[60] mt-2 min-w-44 overflow-hidden rounded-xl border border-line bg-card p-1.5 shadow-xl"
        >
          {languages.map((language) => (
            <button
              key={language.code}
              type="button"
              role="menuitem"
              disabled={!ready}
              onClick={() => chooseLanguage(language.code)}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-ink transition hover:bg-bg disabled:cursor-wait disabled:opacity-50"
            >
              <span aria-hidden="true">{language.flag}</span>
              <span>{language.label}</span>
            </button>
          ))}
          <div className="mt-1 border-t border-line px-3 py-2 text-[10px] text-muted">
            Powered by Google Translate
          </div>
        </div>
      )}

      <div
        id="google_translate_element"
        aria-hidden="true"
        className="pointer-events-none absolute -left-[10000px] top-0 h-px w-px overflow-hidden"
      />
    </div>
  );
}
