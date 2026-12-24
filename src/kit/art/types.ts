import type { ViewStyle } from "onejs-react"
import type { IconName } from "../icons/paths"

/** One number for all four sides, or `[top, right, bottom, left]`. */
export type Sides = number | readonly [number, number, number, number]

/** Every part a theme can draw. A name a theme leaves out is drawn flat, from its colour tokens. */
export type PieceName =
    | "window" | "title" | "crest" | "close" | "panel" | "inset" | "banner" | "divider" | "tooltip" | "toast"
    | "button" | "buttonPrimary" | "buttonDanger" | "iconButton" | "tab" | "tabSide" | "field" | "row"
    | "slot" | "slotCommon" | "slotUncommon" | "slotRare" | "slotEpic" | "slotLegendary" | "slotSelected"
    | "actionBar" | "keycap" | "badge" | "level" | "count" | "glint"
    | "barFrame" | "barGround" | "barFill" | "barTip" | "barLabel" | "portrait" | "unitFrame" | "aura" | "coin"
    | "checkbox" | "checkboxOn" | "radio" | "radioOn" | "switch" | "switchOn" | "knob"
    | "rail" | "railFill" | "thumb" | "scrollRail" | "scrollThumb"

/**
 * One piece's pictures. Sizes are in the kit's units (one unit is one pixel at
 * 1080p); a picture has `density` pixels to the unit.
 */
export interface ArtPiece {
    image: string
    /** What must not stretch, from each edge. Leave it out for a picture drawn whole. */
    slice?: Sides
    /** How far the picture reaches past the part's own box: a shadow, a glow, a corner that sticks out. */
    outset?: Sides
    /** Room the part leaves inside its box for what it holds. */
    pad?: Sides
    over?: string
    down?: string
    /** Selected, or open. */
    on?: string
    onOver?: string
    off?: string
    /** Strips that repeat along its sides, over the picture in every state: stitches, lace, holes. */
    trim?: readonly Trim[]
}

/** A small picture repeated along one side of a piece, a whole number of times. Its size is a guide: it gives a little so that it fits. */
export interface Trim {
    image: string
    /** The picture while the part is chosen. */
    on?: string
    /** The picture while the part is disabled. */
    off?: string
    width: number
    height: number
    side: "top" | "right" | "bottom" | "left"
    /** How far its outer edge lies inside the piece's box. Less than zero hangs out of it. Default 0. */
    in?: number
    /** How much of the side stays free at its start and end, for corners. Default 0. */
    ends?: number | readonly [start: number, end: number]
}

export type TextRole = "title" | "head" | "body" | "label" | "small" | "count" | "number" | "button" | "tab" | "name"

/** What words stand on, or what they say: each has its colour in the theme. */
export type SayTone =
    | "muted" | "accent" | "onTitle" | "onInset" | "onButton" | "onPrimary" | "onDanger" | "onTab" | "onTabSelected" | "onSelected"
    | "onTooltip" | "onTooltipMuted" | "onTooltipGain" | "onTooltipLoss"
    | "onTooltipUncommon" | "onTooltipRare" | "onTooltipEpic" | "onTooltipLegendary" | "onBar" | "gain" | "loss" | "common" | "uncommon" | "rare" | "epic" | "legendary"

/** Sizes the kit lays its parts out with, in units. Each has a default. */
export interface KitMetrics {
    /** Sizes of words set by a part are rounded to a multiple of this, for a font made of whole pixels. 0 leaves them. */
    fontStep: number
    slot: number
    slotGap: number
    bar: number
    title: number
    /** How much of the title stands above the window's top edge, for a ribbon or a crest. */
    titleRise: number
    /** How far the title is held in from the window's sides. */
    titleInset: number
    /** How much shorter the title is at its right when there is a close button beside it. */
    titleEnd: number
    titleAlign: "center" | "left"
    /** How far inside the title's box the `glint` stays, for a ribbon whose ends hang lower than its band. */
    titleGlint: Sides
    close: number
    /** The close button's place from the window's top right corner. */
    closeAt: readonly [top: number, right: number]
    buttonSm: number
    buttonMd: number
    buttonLg: number
    tab: number
    tabGap: number
    /** How much a tab overlaps what it opens, so the two read as one shape. */
    tabOverlap: number
    row: number
    check: number
    switchWidth: number
    switchHeight: number
    thumb: number
    rail: number
    scroll: number
    keycap: number
    ringRadius: number
}

/** Something that sticks out of a part's frame: a bow, a strip of tape, a crest. */
export interface Ornament {
    image: string
    width: number
    height: number
    /** Which corner or edge middle it is placed from. */
    at: "topLeft" | "top" | "topRight" | "left" | "right" | "bottomLeft" | "bottom" | "bottomRight"
    /** Moved from there, right and down. Default `[0, 0]`, centred on the edge or corner. */
    shift?: readonly [x: number, y: number]
    rotate?: number
}

export type OrnamentPlace = "window" | "panel" | "tooltip" | "toast" | "unitFrame" | "actionBar"

/** Where a part comes from when it appears, and how it settles. */
export interface Entrance {
    ms: number
    /** `steps` jumps in a few frames, for pixel art. `back` goes a little past and returns. */
    ease: "out" | "back" | "steps"
    scale?: number
    x?: number
    y?: number
    rotate?: number
}

/** How a theme moves. */
export interface KitMotion {
    window: Entrance
    tooltip: Entrance
    toast: Entrance
    /** A part's size under the pointer, and while held. */
    over: number
    down: number
    /** The `glint` piece's way across a title or a main button. */
    glint: { ms: number; ease: Entrance["ease"] }
    /** How far a held button sinks. */
    sink: number
}

/** How a theme shapes a bar's fill. */
export interface BarShape {
    /** The fill in blocks this wide, with this gap. */
    step?: number
    gap?: number
    /** Leans the blocks, in units from top to bottom. */
    lean?: number
}

/** A theme's own drawing of the kit. Goes on `ThemeTokens.art`. */
export interface ThemeArt {
    /** Put before every picture and font name, for example `Singtaa.RoyalTheme/`. */
    folder?: string
    /** Picture pixels to one unit. Default 2, exact at 4K. */
    density?: number
    /** Draw pictures without smoothing, for pixel art. */
    crisp?: boolean
    pieces: Partial<Record<PieceName, ArtPiece>>
    /** Font names, loaded as the pictures are. A role with none of its own takes another's: `tab` the `button`'s, `head` the `title`'s, `count` the `number`'s, the rest `body`'s. */
    fonts?: { body?: string; title?: string; number?: string } & Partial<Record<TextRole, string>>
    /** Each role's own size, spacing, outline and so on. */
    text?: Partial<Record<TextRole, ViewStyle>>
    /** What words of one colour add to their role's look, such as an outline in the green button's own dark for `onPrimary`. */
    tones?: Partial<Record<SayTone, ViewStyle>>
    metrics?: Partial<KitMetrics>
    /** Put before a title's words, such as `//`, in the accent colour. */
    titleMark?: string
    ornaments?: Partial<Record<OrnamentPlace, readonly Ornament[]>>
    motion?: Partial<KitMotion>
    barShape?: BarShape
    cooldown?: Partial<CooldownLook>
    /** Item pictures by name, for `ItemSlot` and friends. */
    items?: Readonly<Record<string, string>>
    signs?: ThemeSigns
}

/** The theme's own signs, in place of the kit's lines. */
export interface ThemeSigns {
    /** A picture for each sign, white on clear: a part gives it the colour of its words. A name left out keeps its lines. */
    pictures: Partial<Record<IconName, string>>
    /** How wide a picture is, in units. A `crisp` theme's signs are only drawn at whole multiples of it. Default 24. */
    size?: number
}

/** How large a sign's picture is drawn. Whole multiples keep a crisp one's pixels square, so it may be a little larger or smaller than asked for. */
export function signSize(asked: number, own: number, crisp: boolean): number {
    return crisp ? Math.max(1, Math.ceil(asked / own - 0.5)) * own : asked
}

/** The shade over a slot that is not ready. */
export interface CooldownLook {
    color: string
    opacity: number
    /** How round its corners are, for a slot with round ones. */
    radius: number
    /** A round disc of this colour behind the seconds, for pictures too light or busy to read them on. */
    ground?: string
}

export const DEFAULT_COOLDOWN: CooldownLook = { color: "#000000", opacity: 0.62, radius: 0 }

export const DEFAULT_METRICS: KitMetrics = {
    fontStep: 0, slot: 64, slotGap: 8, bar: 24,
    title: 56, titleRise: 0, titleInset: 0, titleEnd: 0, titleAlign: "center", titleGlint: 0, close: 36, closeAt: [10, 10],
    buttonSm: 36, buttonMd: 48, buttonLg: 60,
    tab: 44, tabGap: 4, tabOverlap: 0, row: 48,
    check: 28, switchWidth: 60, switchHeight: 32, thumb: 28, rail: 12, scroll: 12, keycap: 28,
    ringRadius: 8,
}

export const DEFAULT_MOTION: KitMotion = {
    window: { ms: 160, ease: "out", scale: 0.97, y: 8 },
    tooltip: { ms: 90, ease: "out", y: 4 },
    toast: { ms: 220, ease: "out", y: -20 },
    over: 1, down: 1, sink: 1,
    glint: { ms: 700, ease: "out" },
}

export function sides(value: Sides | undefined): readonly [number, number, number, number] {
    if (value === undefined) return [0, 0, 0, 0]
    return typeof value === "number" ? [value, value, value, value] : value
}

/** Every picture name a theme's art uses, each once. */
export function pictureNames(art: ThemeArt): string[] {
    const names = new Set<string>()
    for (const piece of Object.values(art.pieces)) {
        for (const name of [piece.image, piece.over, piece.down, piece.on, piece.onOver, piece.off]) {
            if (name) names.add(name)
        }
        for (const trim of piece.trim ?? []) {
            names.add(trim.image)
            if (trim.on) names.add(trim.on)
            if (trim.off) names.add(trim.off)
        }
    }
    for (const list of Object.values(art.ornaments ?? {})) for (const ornament of list) names.add(ornament.image)
    for (const name of Object.values(art.items ?? {})) names.add(name)
    for (const name of Object.values(art.signs?.pictures ?? {})) names.add(name)
    return [...names]
}
