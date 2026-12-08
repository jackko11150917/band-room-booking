"use client";

import { useSyncExternalStore } from "react";

type Theme = "light" | "dark";

const STORAGE_KEY = "tbr-theme";
const THEME_EVENT = "tbr-theme-change";

function getThemeSnapshot(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerSnapshot(): Theme {
  return "light";
}

function subscribeTheme(callback: () => void) {
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function applyTheme(next: Theme) {
  document.documentElement.classList.toggle("dark", next === "dark");
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // ignore storage errors in restricted environments
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

function SunIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  );
}

function MoonIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerSnapshot,
  );

  return (
    <>
      {/* Mobile: compact 1-tap icon toggle */}
      <button
        type="button"
        onClick={() => applyTheme(theme === "dark" ? "light" : "dark")}
        aria-label={theme === "dark" ? "切換至日間模式" : "切換至夜間模式"}
        title={theme === "dark" ? "切換至日間模式" : "切換至夜間模式"}
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-ink transition hover:border-ink sm:hidden"
      >
        {theme === "dark" ? (
          <SunIcon className="h-4 w-4" />
        ) : (
          <MoonIcon className="h-4 w-4" />
        )}
      </button>

      {/* Tablet / Desktop: segmented light/dark switcher */}
      <div
        role="group"
        aria-label="外觀模式"
        className="hidden shrink-0 items-center rounded-md border border-border bg-surface-subtle p-0.5 sm:inline-flex"
      >
        <button
          type="button"
          onClick={() => applyTheme("light")}
          aria-pressed={theme === "light"}
          title="日間模式"
          className={`inline-flex items-center gap-1 whitespace-nowrap rounded-[5px] px-2 py-1 text-xs font-semibold transition ${
            theme === "light"
              ? "bg-surface text-ink shadow-xs"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <SunIcon className="h-3.5 w-3.5" />
          <span>日間</span>
        </button>

        <button
          type="button"
          onClick={() => applyTheme("dark")}
          aria-pressed={theme === "dark"}
          title="夜間模式"
          className={`inline-flex items-center gap-1 whitespace-nowrap rounded-[5px] px-2 py-1 text-xs font-semibold transition ${
            theme === "dark"
              ? "bg-surface text-ink shadow-xs"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <MoonIcon className="h-3.5 w-3.5" />
          <span>夜間</span>
        </button>
      </div>
    </>
  );
}
