/**
 * Theme choice shared by the pre-paint script in `app/layout.tsx` (server) and
 * `ThemeToggle` (client). A plain module, not a "use client" file, so the
 * server layout imports the values themselves.
 *
 * The choice lives in two places: `localStorage[THEME_STORAGE_KEY]` (survives
 * reloads and new tabs) and `data-theme` on `<html>` (what globals.css reads).
 * No stored value and no attribute means "follow the operating system".
 */
export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "rakait-theme";

/**
 * Copies a stored choice to `data-theme` on `<html>` when the element has no
 * choice yet. O(1), one synchronous storage read. The try/catch covers
 * browsers that throw on `localStorage` access (blocked storage, some private
 * modes): the page then follows the system. Any stored value other than
 * "light" or "dark" is ignored.
 *
 * Self-contained on purpose: `THEME_INIT_SCRIPT` inlines this function's own
 * source text, so the body may use only its parameter and browser globals,
 * never an import or a module-level name.
 *
 * Args:
 *   storageKey: The `localStorage` key that holds the choice.
 */
function copyStoredThemeToRoot(storageKey: string): void {
  try {
    const root = document.documentElement;
    if (root.dataset.theme) return;
    const stored = localStorage.getItem(storageKey);
    if (stored === "light" || stored === "dark") root.dataset.theme = stored;
  } catch {
    // Storage unavailable: no attribute, the system theme applies.
  }
}

/**
 * Source of the blocking `<head>` script: applies a stored choice before the
 * first paint, so a visitor whose choice differs from the system never sees
 * the other theme first (SPEC round 24). Built from the text of
 * `copyStoredThemeToRoot`, so the script and `applyStoredTheme` cannot drift
 * apart.
 */
export const THEME_INIT_SCRIPT = `(${copyStoredThemeToRoot.toString()})(${JSON.stringify(THEME_STORAGE_KEY)})`;

/**
 * Applies a stored choice from client code, for documents where the `<head>`
 * script did not run: React inserts but does not execute a `<script>` it
 * renders in the browser, which is how Next shows a `notFound()` from a
 * dynamic route (the server sends an empty `<html id="__next_error__">`) and
 * `global-error.tsx`. A no-op when `<html>` already carries a choice, which
 * is every server-rendered page. Call from `useLayoutEffect` so it lands
 * before the paint of the same commit.
 */
export function applyStoredTheme(): void {
  copyStoredThemeToRoot(THEME_STORAGE_KEY);
}
