import type { ThemeTokens } from "./tokens"
import { resolveTheme } from "./registry"
import { withKitTokens } from "./kitTokens"

// OneJS's runtime installs these, and a cart's types do not have them.
declare const __root: any
declare function compileStyleSheet(uss: string, name?: string): boolean
declare function removeStyleSheet(name: string): boolean

const ROOT_CLASS = "ojs-root"
const SHEET_NAME = "ojs-theme"

/** `surfaceRaised` -> `surface-raised`, `radiusSm` -> `radius-sm`, `space1` -> `space-1`. */
function camelToKebab(s: string): string {
  return s
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/([a-zA-Z])([0-9])/g, "$1-$2")
    .toLowerCase()
}

/**
 * Emit a theme as USS custom properties and apply it to the panel.
 *
 * Generates a single `.ojs-root { --ojs-*: value; }` sheet, compiles it via the
 * runtime USS compiler (dedup-by-name replaces any prior theme), and tags the
 * render root with `ojs-root` so every descendant inherits the variables.
 *
 * Because Unity resolves `var()` against the cascade at apply time, swapping
 * themes is a single crossing with no React re-render and no per-element style
 * re-marshal. Call once at startup, then again whenever the theme changes.
 *
 * @param theme The theme to apply: a `ThemeTokens` object or a registered theme
 *   name (e.g. `"dark"`, `"light"`, or a premade theme's name).
 * @param target Optional element to carry the `ojs-root` class. Defaults to the
 *   global render root (`__root`).
 */
export function applyTheme(theme: ThemeTokens | string, target?: any): void {
  const resolved = withKitTokens(resolveTheme(theme))

  // Materialize interaction-state fallbacks so components can reference these vars
  // directly (the runtime USS compiler doesn't reliably resolve a var-in-var chain,
  // so `var(--ojs-primary-active, var(--ojs-primary-hover))` is not an option).
  const tokens: ThemeTokens = {
    ...resolved,
    overlayActive: resolved.overlayActive ?? resolved.overlayHover,
    primaryActive: resolved.primaryActive ?? resolved.primaryHover,
    dangerHover: resolved.dangerHover ?? resolved.danger,
    dangerActive: resolved.dangerActive ?? resolved.dangerHover ?? resolved.danger,
  }

  const decls = Object.entries(tokens)
    .filter(([, value]) => typeof value === "string" || typeof value === "number")
    .map(([key, value]) => `    --ojs-${camelToKebab(key)}: ${value};`)
    .join("\n")

  // Map Unity's native control text vars to our foreground. The default runtime
  // theme (UnityDefaultRuntimeTheme.tss) sets these to dark-mode light values, and
  // native sub-elements (TextField text, native control labels) read them, which
  // would otherwise win over our `color` and stay light in a light theme. Use the
  // literal value, not var(--ojs-fg): the runtime USS compiler doesn't reliably
  // resolve a var-in-var chain.
  // Guard on `fg` (required, but a partial theme via `as any` could omit it) so we
  // never emit `--unity-colors-default-text: undefined;`.
  const nativeOverrides = tokens.fg
    ? [
        `--unity-colors-default-text: ${tokens.fg};`,
        `--unity-colors-label-text: ${tokens.fg};`,
        `--unity-colors-input_field-text: ${tokens.fg};`,
      ]
        .map((d) => `    ${d}`)
        .join("\n")
    : ""

  // Apply the theme font on the root so every descendant inherits it (UITK
  // `-unity-font-definition` is an inherited property). Only when the theme sets
  // one: otherwise the panel's default font is left untouched. Because it lives
  // in this same sheet, a theme swap correctly clears it when the next theme has none.
  const fontRule = tokens.font ? "\n    -unity-font-definition: var(--ojs-font);" : ""

  const uss = `.${ROOT_CLASS} {\n${decls}\n${nativeOverrides}${fontRule}\n}`
  if (compileStyleSheet(uss, SHEET_NAME) === false) {
    console.warn("[onejs-ui] applyTheme: theme stylesheet failed to compile")
  }

  const root = target ?? (typeof __root !== "undefined" ? __root : undefined)
  try {
    root?.AddToClassList?.(ROOT_CLASS)
  } catch {
    // Root not ready yet (e.g. called before render); the class is idempotent,
    // so a later applyTheme() call will tag it.
  }
}

/**
 * Remove the applied theme: drop the variables sheet and the `ojs-root` class.
 * Mainly for symmetry on `ThemeProvider` unmount / hot reload (the provider usually
 * lives the panel's lifetime, so most apps never need this).
 */
export function removeTheme(target?: any): void {
  try { removeStyleSheet?.(SHEET_NAME) } catch {}
  const root = target ?? (typeof __root !== "undefined" ? __root : undefined)
  try { root?.RemoveFromClassList?.(ROOT_CLASS) } catch {}
}
