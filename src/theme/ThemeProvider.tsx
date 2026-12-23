import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { applyTheme, removeTheme } from "./applyTheme"
import { darkTheme } from "./dark"
import { resolveTheme } from "./registry"
import type { ThemeTokens } from "./tokens"
import { ArtContext, describeArt, loadArt, pictureNames } from "../kit/art"
import { withKitTokens } from "./kitTokens"
import { initFocusVisible, disposeFocusVisible } from "../foundation/focus/focusVisible"

interface ThemeContextValue {
  /** The currently active token set (read for inline/dynamic values that can't use USS var()). */
  tokens: ThemeTokens
  /** The registered name of the active theme, when it was chosen by name ("dark", "pixel"); undefined for a tokens object. */
  name?: string
  /** Swap the active theme by tokens object or registered name. Instant: recompiles the variables sheet; only `useTheme()` consumers re-render, not the var()-styled tree. */
  setTheme: (theme: ThemeTokens | string) => void
}

const ThemeContext = createContext<ThemeContextValue>({
  tokens: darkTheme,
  setTheme: () => {},
})

export interface ThemeProviderProps {
  /** The theme: a `ThemeTokens` object or a registered theme name. Defaults to
   *  `darkTheme`. Changing it switches the theme, as `setTheme()` from `useTheme()`
   *  does; pass a stable object (a constant or a memoised value), since a new object
   *  on every render re-applies the theme each time. */
  theme?: ThemeTokens | string
  children?: ReactNode
}

/**
 * Applies a theme to the panel and exposes it via `useTheme()`.
 *
 * The visual theming happens through USS variables (see `applyTheme`), so the
 * provider does not need to re-render the tree to restyle it. The context only
 * carries the live token values (for the inline/dynamic long tail) and the
 * `setTheme` swapper.
 */
export function ThemeProvider({ theme = darkTheme, children }: ThemeProviderProps) {
  const [active, setActive] = useState(() => describe(theme))
  const tokens = active.tokens

  // Follow the prop after mount, so <ThemeProvider theme={dark ? "dark" : "light"}>
  // switches. The first run is the mount itself, already in state.
  const mounted = useRef(false)
  useLayoutEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    setActive(describe(theme))
  }, [theme])

  useLayoutEffect(() => {
    // Kit colours filled in and art left out here too, so an older applyTheme
    // (an OJPlay container's own onejs-ui) gets plain values only.
    applyTheme({ ...withKitTokens(tokens), art: undefined })
  }, [tokens])

  const art = useThemeArt(tokens)

  // Drop the theme sheet + root class on UNMOUNT only (separate [] effect, so a
  // theme swap above doesn't briefly remove the sheet).
  useLayoutEffect(() => () => removeTheme(), [])

  // Focus-visible ring manager: one-shot (not keyed on tokens, so a theme swap
  // doesn't tear it down). Lives for the panel's lifetime.
  useLayoutEffect(() => {
    initFocusVisible()
    return () => disposeFocusVisible()
  }, [])

  const setTheme = useCallback((next: ThemeTokens | string) => setActive(describe(next)), [])

  // Memoized so consumers only re-render when the theme actually changes, not on every
  // unrelated re-render of ThemeProvider's parent.
  const value = useMemo(() => ({ tokens, name: active.name, setTheme }), [tokens, active.name, setTheme])

  return (
    <ThemeContext.Provider value={value}>
      {art === null ? null : <ArtContext.Provider value={art}>{children}</ArtContext.Provider>}
    </ThemeContext.Provider>
  )
}

/**
 * The theme's art once it is loaded, and null until then: a first frame drawn
 * flat and then redrawn would flash. A theme with no art, or one whose art
 * loads at once, is never null. While a new theme loads, the old art stays.
 */
function useThemeArt(tokens: ThemeTokens) {
  const { art } = tokens
  const [loaded, setLoaded] = useState<{ art: typeof art } | null>(null)
  const pending = useMemo(() => {
    if (art === undefined) return null
    const folder = art.folder ?? ""
    const fonts = Object.values(art.fonts ?? {}).filter((name) => name !== undefined)
    return loadArt(pictureNames(art).map((name) => folder + name), fonts.map((name) => folder + name), art.crisp)
  }, [art])
  useLayoutEffect(() => {
    let live = true
    if (pending !== null) void pending.then(() => { if (live) setLoaded({ art }) })
    return () => { live = false }
  }, [pending, art])
  const ready = pending === null || loaded?.art === art
  const last = useRef<ReturnType<typeof describeArt> | null>(null)
  return useMemo(() => {
    if (ready) last.current = describeArt(art)
    return last.current
  }, [ready, art])
}

function describe(theme: ThemeTokens | string): { tokens: ThemeTokens; name?: string } {
  return { tokens: resolveTheme(theme), name: typeof theme === "string" ? theme : undefined }
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext)
}
