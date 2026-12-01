"use client";

import { useLayoutEffect } from "react";
import { THEME_STORAGE_KEY, applyStoredTheme, type Theme } from "@/lib/theme";

/**
 * The theme on screen: the visitor's choice if `<html>` carries one, else the
 * operating system's. Read from the DOM at click time, so there is no React
 * state to fall out of step with the pre-paint script or a system change.
 */
function displayedTheme(): Theme {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** One grid cell shared by every label, so the button is as wide as the widest. */
const LABEL_CELL = "col-start-1 row-start-1";

/**
 * Header button that switches to the other theme and remembers the choice
 * (SPEC round 24). The label names the action: "โหมดมืด" while the page is
 * light, "โหมดสว่าง" while it is dark.
 *
 * Both labels are in the markup and globals.css displays the one that fits
 * the theme on screen. The server cannot know the theme, so a label chosen in
 * JavaScript would either mismatch at hydration or flip after it; chosen in
 * CSS it is right from the first paint, follows a system theme change with no
 * listener, and the hidden one (`display: none`) is not read out.
 */
export function ThemeToggle() {
  // Pages React renders in the browser (a product 404) never ran the <head>
  // script; apply the stored choice before this commit is painted. No-op on
  // server-rendered pages, where <html> already has it.
  useLayoutEffect(applyStoredTheme, []);

  const toggle = () => {
    const next: Theme = displayedTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage blocked or full: the theme still switches for this page view.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="btn btn-secondary min-w-11 px-2 text-xs whitespace-nowrap sm:px-3 sm:text-sm"
    >
      <span className="grid justify-items-center">
        {/* Width holder: the longer label, laid out but never shown or read
            out, so the button does not change width (and move the shortcuts
            beside it) when the displayed label changes. */}
        <span aria-hidden="true" className={`${LABEL_CELL} invisible`}>
          โหมดสว่าง
        </span>
        <span className={`${LABEL_CELL} theme-label-for-light`}>โหมดมืด</span>
        <span className={`${LABEL_CELL} theme-label-for-dark`}>โหมดสว่าง</span>
      </span>
    </button>
  );
}
