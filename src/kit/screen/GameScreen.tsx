import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react"
import { Portal, View, type NavigationEventData, type PointerEventData, type ViewStyle } from "onejs-react"
import { focusElement, getFocusedElement, isSameElement, isWithin } from "../../foundation/focus"
import { Appear, QUIET_CLASS, useArt } from "../art"
import { fitScreen, placeTip, type Box, type TipPlace } from "./place"
import { goesRound, isWay, reachable, stepAside, wentOn } from "./reach"
import { thousands } from "../../utils/thousands"

export interface ScreenSpace {
    /** The screen's size in units. */
    width: number
    height: number
    /** Window pixels to one unit. */
    scale: number
    /** Taller than wide: a phone held upright. */
    tall: boolean
    /** Turns a position or box from an event or `worldBound` into this space. */
    toUnits: (box: Box) => Box
    /** Shows a tip beside an element until `hideTip` is called with the same element. With the `window` it is in, the tip stays outside that: beside it, or where `where` says. */
    showTip: (anchor: any, tip: ReactNode, window?: any, where?: TipPlace) => void
    hideTip: (anchor: any) => void
}

/** What the kit says by itself. */
export interface KitWords {
    /** Over the card of what is worn in an item's place, and in that card's place when it is empty. */
    worn: string
    nothingWorn: string
    /** Over what changes if the player wears it. */
    ifWorn: string
    /** In a shop's row when the player has too little. */
    short: (missing: number) => string
}

const WORDS: KitWords = { worn: "Worn now", nothingWorn: "Nothing worn there", ifWorn: "If you wear this", short: (missing) => `You need ${thousands(missing)} more` }
const WordsContext = createContext(WORDS)
export const useWords = () => useContext(WordsContext)

/** The window a part is in, and where that wants its tips. */
export const WindowContext = createContext<{ box: RefObject<any>; tips?: TipPlace } | null>(null)

const MOUSE = 0
interface ItemSigns { name: string; rarity?: string; count?: number; price?: number; stats?: readonly { label: string; value: string | number; change?: number }[] }
const signs = ({ name, rarity, count, price, stats }: ItemSigns) => [name, rarity, count, price, ...(stats ?? []).flatMap((stat) => [stat.label, stat.value, stat.change])].join("|")

/** The item under the pointer or the focus, wherever it is on the screen, and which of the two the player uses. */
function pointing() {
    let now: { anchor: any; item: ItemSigns } | null = null
    const heard = new Set<() => void>()
    const say = () => heard.forEach((tell) => tell())
    return {
        on: (anchor: any, item: ItemSigns) => {
            // Slots are given a new item object on every render. Only a real change is news, or a screen that listens above its slots never rests.
            if (now?.anchor === anchor && signs(now!.item) === signs(item)) return
            now = { anchor, item }
            say()
        },
        off: (anchor: any) => { if (now?.anchor === anchor) { now = null; say() } },
        listen: (tell: () => void) => { heard.add(tell); return () => { heard.delete(tell) } },
        item: () => now?.item ?? null,
        /** The player's last move was made with keys or a gamepad. */
        byKeys: false,
        /** The part whose card is up because the focus is on it. */
        focused: null as any,
        /** Where a finger last touched. Unity puts its mouse there after a tap, which is not a mouse pointing. */
        touch: null as { x: number; y: number } | null,
        /** A mouse the player holds, and not the one a tap leaves behind. */
        byMouse(e: PointerEventData): boolean {
            return e.pointerId === MOUSE && !(this.touch !== null && Math.abs(e.x - this.touch.x) + Math.abs(e.y - this.touch.y) < 2)
        },
    }
}
const PointedContext = createContext(pointing())
export const usePointing = () => useContext(PointedContext)

/** The item the player points at, in any slot of the screen, or null: to show what it would change. */
export function usePointed<T>(): T | null {
    const pointed = usePointing()
    return useSyncExternalStore(pointed.listen, pointed.item) as T | null
}

/** The side of its anchor a tip stands on. */
const TipSide = createContext<"left" | "right">("right")
export const useTipSide = () => useContext(TipSide)

interface Layers { popup: any; drag: any }
type TipState = { anchor: any; tip: ReactNode; window?: any; where?: TipPlace } | null

const ScreenContext = createContext<ScreenSpace | null>(null)
const LayerContext = createContext<Layers>({ popup: null, drag: null })

const FULL: ViewStyle = { position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }

export interface GameScreenProps {
    /**
     * Scale the units to the window, so a layout made at 1080p fits any size,
     * in Unity and in an OJPlay cart. Without it the panel's own scale mode
     * decides. Default false.
     */
    fit?: boolean
    /** With `fit`: how many units across the layout needs in a wide window. One with less room gets it all smaller. Default 1440. */
    wide?: number
    /** The kit's own few words, for a game where things are fitted and not worn, or in another language. */
    words?: Partial<KitWords>
    style?: ViewStyle
    children?: ReactNode
}

/** The root of a game's UI. Tips, dragged items and popups appear over what is in it. */
export function GameScreen({ fit = false, wide, words, style, children }: GameScreenProps) {
    const art = useArt()
    const box = useRef<any>(null)
    const inner = useRef<any>(null)
    const [size, setSize] = useState({ width: 0, height: 0 })
    const [popup, setPopup] = useState<any>(null)
    const [drag, setDrag] = useState<any>(null)
    const setTip = useRef<(change: (now: TipState) => TipState) => void>(() => {})
    const measure = useCallback(() => {
        const bound = box.current?.layout
        if (!bound) return
        const { width, height } = bound
        // Not a number until the first layout.
        if (!(width > 0 && height > 0)) return
        setSize((now) => now.width === width && now.height === height ? now : { width, height })
    }, [])
    useLayoutEffect(measure, [measure])
    // The panel focuses the first control by itself. No ring until the player uses keys or a gamepad.
    const [quiet, setQuiet] = useState(true)
    const [pointed] = useState(pointing)
    const wake = () => { pointed.byKeys = true; if (quiet) setQuiet(false) }
    // Unity looks for the next control straight ahead only. When none is there, this goes to one that lies aside.
    // It looks after Unity has, so it changes no step Unity takes, nor one a part has used for itself.
    // A step to the left or right that Unity took round to the other end is taken back.
    const step = (e: NavigationEventData) => {
        wake()
        const way = e.direction
        const from = getFocusedElement() as any
        if (e.defaultPrevented || !isWay(way) || !from) return
        requestAnimationFrame(() => {
            const now = getFocusedElement() as any
            if (!now || !box.current || !isWithin(inner.current, from)) return
            const at = from.worldBound
            if (!isSameElement(now, from) && wentOn(at, now.worldBound, way)) return
            // A popup keeps the focus in it.
            let within = inner.current
            if (isWithin(popup, from)) for (within = from; !isSameElement(within.parent, popup);) within = within.parent
            const parts = reachable(within, from, isSameElement, (part) => isSameElement(part, popup) || isSameElement(part, drag))
            const next = stepAside(at, parts, way) ?? (goesRound(way) ? null : from)
            if (next) focusElement(next)
        })
    }
    const mouse = useRef({ x: 0, y: 0 })

    const { width, height, scale } = fit ? fitScreen(size.width, size.height, wide) : { ...size, scale: 1 }
    const space = useMemo<ScreenSpace>(() => ({
        width, height, scale, tall: height > width,
        toUnits: (from) => {
            const origin = inner.current?.worldBound ?? { x: 0, y: 0 }
            return { x: (from.x - origin.x) / scale, y: (from.y - origin.y) / scale, width: from.width / scale, height: from.height / scale }
        },
        showTip: (anchor, tip, window, where) => setTip.current(() => ({ anchor, tip, window, where })),
        hideTip: (anchor) => setTip.current((now) => now?.anchor === anchor ? null : now),
    }), [width, height, scale])
    const layers = useMemo(() => ({ popup, drag }), [popup, drag])
    // A card the focus brought up gives way to the mouse.
    const moved = (e: PointerEventData) => {
        const { x, y } = mouse.current
        mouse.current = { x: e.x, y: e.y }
        if (!pointed.byKeys || x === e.x && y === e.y) return
        pointed.byKeys = false
        space.hideTip(pointed.focused)
        pointed.off(pointed.focused)
        pointed.focused = null
    }
    const touched = (e: PointerEventData) => { if (e.pointerId > MOUSE) pointed.touch = { x: e.x, y: e.y } }
    const said = useMemo(() => ({ ...WORDS, ...words }), [words])
    const font = art.font("body")
    const ready = size.width > 0 && size.height > 0

    return (
        <View ref={box} className={quiet ? QUIET_CLASS : undefined} onKeyDown={wake} onNavigationMove={step} onNavigationSubmit={wake} onPointerMove={moved} onPointerDown={touched} onPointerUp={touched} onGeometryChanged={measure} style={{ flexGrow: 1, width: "100%", height: "100%", overflow: "hidden", ...(font ? { fontFamily: font } : null), ...style }}>
            <ScreenContext.Provider value={space}>
                <LayerContext.Provider value={layers}>
                    <PointedContext.Provider value={pointed}>
                        <WordsContext.Provider value={said}>
                            <View ref={inner} style={{ position: "absolute", left: 0, top: 0, width, height, transformOrigin: [0, 0], scale }}>
                                {ready ? children : null}
                                <View ref={setPopup} pickingMode="Ignore" style={FULL} />
                                <TipLayer connect={setTip} />
                                <View ref={setDrag} pickingMode="Ignore" style={FULL} />
                            </View>
                        </WordsContext.Provider>
                    </PointedContext.Provider>
                </LayerContext.Provider>
            </ScreenContext.Provider>
        </View>
    )
}

function TipLayer({ connect }: { connect: { current: (change: (now: TipState) => TipState) => void } }) {
    const [state, setState] = useState<TipState>(null)
    useLayoutEffect(() => { connect.current = setState }, [connect])
    return (
        <View pickingMode="Ignore" style={FULL}>
            {state === null ? null : <PlacedTip key={state.anchor?.__csHandle ?? 0} anchor={state.anchor} window={state.window} where={state.where}>{state.tip}</PlacedTip>}
        </View>
    )
}

function PlacedTip({ anchor, window, where, children }: { anchor: any; window?: any; where?: TipPlace; children: ReactNode }) {
    const screen = useScreen()
    const { motion } = useArt()
    const box = useRef<any>(null)
    const [at, setAt] = useState<{ x: number; y: number; side: "left" | "right" } | null>(null)
    const place = () => {
        const size = box.current?.layout
        const bound = anchor?.worldBound
        if (!size || !bound || !(size.width > 0)) return
        const from = screen.toUnits(bound)
        const next = placeTip(from, size, screen, window?.worldBound ? screen.toUnits(window.worldBound) : null, where)
        setAt((now) => now !== null && now.x === next.x && now.y === next.y ? now : { ...next, side: next.x + size.width <= from.x ? "left" : "right" })
    }
    // A window that is still opening moves, and its tip with it.
    useEffect(() => {
        if (!window) return
        let frame = 0
        let start = 0
        const step = (time: number) => {
            if (start === 0) start = time
            place()
            // One frame more than the opening takes, for its last step.
            frame = time - start <= motion.window.ms ? requestAnimationFrame(step) : requestAnimationFrame(place)
        }
        frame = requestAnimationFrame(step)
        return () => cancelAnimationFrame(frame)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    return (
        <View ref={box} pickingMode="Ignore" onGeometryChanged={place} style={{ position: "absolute", left: at?.x ?? 0, top: at?.y ?? 0, visibility: at === null ? "hidden" : "visible" }}>
            <TipSide.Provider value={at?.side ?? "right"}>{at === null ? children : <Appear from={motion.tooltip} pickingMode="Ignore">{children}</Appear>}</TipSide.Provider>
        </View>
    )
}

/** The screen's size and scale. Works only inside a `GameScreen`. */
export function useScreen(): ScreenSpace {
    const space = useContext(ScreenContext)
    if (space === null) throw new Error("This part needs a <GameScreen> around it.")
    return space
}

/** Puts its children over everything else on the screen, in the same units. */
export function OnTop({ layer = "popup", children }: { layer?: "popup" | "drag"; children: ReactNode }) {
    const container = useContext(LayerContext)[layer]
    return container ? <Portal container={container}>{children}</Portal> : null
}
