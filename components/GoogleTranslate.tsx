"use client";

import { useEffect } from "react";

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

export default function GoogleTranslate() {
  useEffect(() => {
    const initialize = () => {
      const TranslateElement = window.google?.translate?.TranslateElement;
      const mount = document.getElementById("google_translate_element");

      if (!TranslateElement || !mount || mount.dataset.initialized === "true") {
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

      mount.dataset.initialized = "true";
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

    return () => {
      delete window.googleTranslateElementInit;
    };
  }, []);

  return (
    <div
      id="google_translate_element"
      aria-label="Choose website language"
      className="max-w-[132px] overflow-hidden text-xs"
    />
  );
}
