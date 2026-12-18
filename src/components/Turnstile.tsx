"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id?: string) => void;
      remove: (id: string) => void;
    };
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  let s = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`);
  if (!s) {
    s = document.createElement("script");
    s.src = SRC;
    s.async = true;
    document.head.appendChild(s);
  }
  return new Promise((res) => s!.addEventListener("load", () => res(), { once: true }));
}

/**
 * "I'm human" check at the end of a form. Adds a hidden
 * `cf-turnstile-response` field to the form, so read it with FormData.
 * Renders nothing until NEXT_PUBLIC_TURNSTILE_SITE_KEY is set.
 */
export function Turnstile() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!SITE_KEY || !ref.current) return;
    let id: string | undefined;
    let gone = false;
    loadScript().then(() => {
      if (gone || !ref.current || !window.turnstile) return;
      id = window.turnstile.render(ref.current, { sitekey: SITE_KEY, theme: "light", appearance: "always" });
    });
    return () => {
      gone = true;
      if (id) window.turnstile?.remove(id);
    };
  }, []);
  if (!SITE_KEY) return null;
  return <div ref={ref} style={{ gridColumn: "1 / -1", minHeight: 65 }} />;
}

/** Call after a failed send: each token works once. */
export function resetTurnstile() {
  window.turnstile?.reset();
}

export const humanToken = (f: FormData) => (f.get("cf-turnstile-response") as string | null) || undefined;
