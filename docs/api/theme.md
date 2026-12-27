# What a theme is made of

For making a theme, or a part of your own that wears one. What each field looks like is in [kit.md](../kit.md).

Written from the source by `scripts/api.mjs`: change the source, not this page. `(and X)` after a name says it takes all of `X` too.

## Drawing a theme's art

```ts
// Emit a theme as USS custom properties and apply it to the panel. Generates a single `.ojs-root { --ojs-*: value; }` sheet, compiles it via the runtime USS compiler (dedup-by-name replaces any prior theme), and tags the render root with `ojs-root` so every descendant inherits the variables. Because Unity resolves `var()` against the cascade at apply time, swapping themes is a single crossing with no React re-render and no per-element style re-marshal. Call once at startup, then again whenever the theme changes.
applyTheme(theme: ThemeTokens | string, target?: any): void

// Register a theme under a name (idempotent; last registration wins). Warns when a built-in (`dark`/`light`) is clobbered, since names share one global namespace.
registerTheme(name: string, tokens: ThemeTokens): void

// Look up a registered theme by name, or `undefined` if not registered.
getTheme(name: string): ThemeTokens | undefined

// Names of all registered themes (useful for a theme picker).
getRegisteredThemes(): string[]

// One piece of the theme, filling the element it is in, behind what comes after it. Put it first inside an element with `HOST_CLASS` and it follows that element's hover, press and focus on its own, without a render.
<Art>
    name: PieceName
    on?: boolean  // Selected, or open. Default false.
    disabled?: boolean  // Default false.
    tint?: string  // Multiplies the picture's color, for one gray picture in many colors.
    round?: number  // Corner radius when it is drawn flat, for round and pill shaped parts.
    shades?: boolean  // For a part that is pressed: while it is held, a theme with no held picture of it shows its resting picture darker. Default false.
    style?: ViewStyle  // Added to every layer.

// The keyboard and gamepad ring. Last inside an element with `HOST_CLASS`.
<FocusRing>
    radius?: number

// Class for an element whose `Art` answers hover, press and the focus ring.
HOST_CLASS: string

// What the theme sticks onto a part: tape, a bow, a crest. Last inside the part, so it lies on top.
<Ornaments>
    place: OrnamentPlace

// A box that arrives the way the theme says. It moves by style, so nothing re-renders while it does.
<Appear> (and ViewProps)
    ref?: RefObject<any>
    from: Entrance
    children?: ReactNode

// The theme's light, once across the part it is in, each time `play` changes and is not 0. Nothing without a `glint` piece. `within` keeps it that far inside the part's box.
<Glint>
    play: number
    within?: Sides

// Moves an element without a render, for something that changes every frame. A style set on an element directly takes Unity's own structs, not the plain numbers a `style` prop does.
moveElement(element: any, to: { x?: number; y?: number; scale?: number; rotate?: number; opacity?: number; }): void

// The padding a piece asks for, as a style.
padOf(piece: ArtPiece | undefined, fallback: number): ViewStyle

// Sets how themes load their art. Call it before the first render. ```ts import { loadTexture, loadFont } from "oj" setArtLoader({ picture: loadTexture, font: loadFont }) ```
setArtLoader(next: ArtLoader): void

// The active theme's pictures, fonts and sizes, for a part of your own.
useArt(): LoadedArt
```

## Types

```ts
// Semantic design tokens for onejs-ui. Every field maps to a `--ojs-<kebab-case>` USS custom property emitted by `applyTheme()`. Components reference these via `var(--ojs-*)` in their `.module.uss` files (never inline `style=`, which cannot read USS variables). Values are plain USS-ready strings: colors (`#rrggbb` / `rgba(...)`), lengths (`8px`), durations (`160ms`), easing keywords (`ease-in-out`). Swapping the whole set (light/dark/custom) is one `applyTheme()` call that recompiles a single `:root`-equivalent variables sheet; Unity re-resolves the cascade natively with no React re-render and no per-element style re-marshal.
ThemeTokens {
    bg: string  // Page/window background (lowest layer).
    surface: string  // Default raised surface: cards, inputs, control fills.
    surfaceRaised: string  // A step above `surface` for stacked/elevated panels.
    overlay: string  // Highest layer: floating overlays (dialog/popover/menu bodies).
    overlayHover: string  // Translucent fill for subtle hover on bordered/ghost controls.
    overlayActive?: string  // Translucent fill for the pressed (`:active`) state of bordered/ghost controls. Optional; `applyTheme()` falls back to `overlayHover`, so themes that don't set it keep today's behavior (no distinct pressed tint). Use a stronger alpha than `overlayHover` so click-hold reads as a state change.
    fg: string  // Primary text.
    fgMuted: string  // Secondary text (de-emphasized but readable): captions, helper text.
    fgSubtle: string  // Faintest text/icon tone: placeholders, disabled-ish hints, dividers' lighter use.
    border: string
    ring: string
    ringLine?: string  // A thin line round the kit's focus ring, so it shows on light and dark alike. None when unset.
    focusWidth?: string  // `--ojs-focus-width` (optional; default `2px`). Border thickness of the keyboard focus ring, shared by every control (Button, Input, Checkbox, Radio, Switch, Slider, and the `ring` primitive) so the ring is uniform and visible even on sprite-skinned themes that zero out a control's resting border. Each control falls back to `2px` via `var(--ojs-focus-width, 2px)`, so themes need not set it. Keep it small (1-3px): Button, Input, and Switch reserve a constant transparent border of this width at rest (so the ring never reflows), so a large value also enlarges their resting geometry.
    primary: string
    primaryHover: string
    primaryActive?: string  // Pressed (`:active`) fill for primary/filled buttons. Optional; `applyTheme()` falls back to `primaryHover`. Pick a step past `primaryHover` (usually darker) so click-hold reads as a state change.
    onPrimary: string
    danger: string
    dangerHover?: string  // Hover fill for danger buttons. Optional; `applyTheme()` falls back to `danger`.
    dangerActive?: string  // Pressed (`:active`) fill for danger buttons. Optional; `applyTheme()` falls back to `dangerHover`.
    onDanger: string
    success: string
    warning: string
    info: string
    onSuccess?: string  // Words on each of the three. White, near black and white when left out.
    onWarning?: string
    onInfo?: string
    radiusSm: string
    radiusMd: string
    radiusLg: string
    radiusFull: string
    space1: string
    space2: string
    space3: string
    space4: string
    space5: string
    space6: string
    fontSizeSm: string
    fontSizeMd: string
    fontSizeLg: string
    fontSizeXl: string
    motionFast: string
    motionBase: string
    motionSlow: string
    ease: string
    font?: string  // `--ojs-font`
    cardImage?: string  // `--ojs-card-image`
    cardSlice?: string  // `--ojs-card-slice` (pixel inset, all four sides)
    cardSliceScale?: string  // `--ojs-card-slice-scale`
    buttonImage?: string  // `--ojs-button-image` (filled intents only; secondary/ghost clear it). Also applies to the `danger` intent (which has no separate frame slot), so the frame art should be intent-neutral: a transparent interior that lets the per-intent background-color show through: rather than baking in the primary color.
    buttonImageHover?: string  // `--ojs-button-image-hover` (filled-button frame on hover)
    buttonImageActive?: string  // `--ojs-button-image-active` (filled-button frame while pressed)
    buttonSlice?: string  // `--ojs-button-slice` (pixel inset, all four sides)
    buttonSliceScale?: string  // `--ojs-button-slice-scale`
    inputImage?: string  // `--ojs-input-image` (9-slice frame for the text field)
    inputSlice?: string  // `--ojs-input-slice` (pixel inset, all four sides)
    inputSliceScale?: string  // `--ojs-input-slice-scale`
    checkboxImage?: string  // `--ojs-checkbox-image` (unchecked box)
    checkboxImageChecked?: string  // `--ojs-checkbox-image-checked` (checked box, with the check baked into the sprite). Without it, the flat (un-themed) checkbox indicates "checked" by filling the box with `primary`: it shows no separate check glyph (UITK's native checkmark image is suppressed by the skin slot). Supply a sprite with a check drawn in if you want a glyph.
    checkboxBorderWidth?: string  // `--ojs-checkbox-border-width` (default `1px`; set `0` when the sprite has its own frame)
    radioImage?: string  // `--ojs-radio-image` (unselected ring)
    radioImageChecked?: string  // `--ojs-radio-image-checked` (selected ring, dot baked in)
    radioRadius?: string  // `--ojs-radio-radius` (default `9px`; set `0` to square the ring)
    radioBorderWidth?: string  // `--ojs-radio-border-width` (default `1px`)
    radioDotColor?: string  // `--ojs-radio-dot-color` (default `var(--ojs-primary)`; set transparent when the dot is baked into the sprite)
    switchTrackImage?: string  // `--ojs-switch-track-image` (off)
    switchTrackImageChecked?: string  // `--ojs-switch-track-image-checked` (on)
    switchKnobImage?: string  // `--ojs-switch-knob-image`
    switchRadius?: string  // `--ojs-switch-radius` (default `11px`; set `0` to square the track)
    switchKnobRadius?: string  // `--ojs-switch-knob-radius` (default `7px`; set `0` to square the knob)
    sliderRailImage?: string  // `--ojs-slider-rail-image`
    sliderThumbImage?: string  // `--ojs-slider-thumb-image`
    sliderRadius?: string  // `--ojs-slider-radius` (default `3px`; rail)
    sliderThumbRadius?: string  // `--ojs-slider-thumb-radius` (default `8px`)
    sliderRailSlice?: string  // `--ojs-slider-rail-slice` (9-slice inset for the rail, which stretches to width; default `0`)
    sliderRailSliceScale?: string  // `--ojs-slider-rail-slice-scale` (default `1px`; set <1px to downscale hi-density rail art so its end caps stay crisp, mirroring the other 9-slice surfaces)
    surfaceImage?: string  // `--ojs-surface-image` (9-slice frame for floating/overlay surfaces)
    surfaceSlice?: string  // `--ojs-surface-slice` (pixel inset, all four sides)
    surfaceSliceScale?: string  // `--ojs-surface-slice-scale`
    titleBg?: string  // Title bars. Falls back to `surfaceRaised`.
    onTitle?: string  // Falls back to `fg`.
    inset?: string  // Sunk areas: item grids, fields, the ground of a bar. Falls back to `bg`.
    onInset?: string  // Falls back to `fg`.
    onSlot?: string  // A sign in a slot.
    selected?: string  // The chosen tab, row or slot. Falls back to `primary`.
    accent?: string  // Words and signs that stand out on a panel: a speaker's name. Falls back to `selected`.
    onSelected?: string  // Falls back to `onPrimary`.
    onButton?: string  // Text on plain buttons. Falls back to `fg`.
    onTab?: string  // Text on tabs that are not chosen. Falls back to `onButton`.
    onTabSelected?: string  // Text on the chosen tab. Falls back to `onSelected`.
    tooltipBg?: string  // Falls back to `overlay`.
    onTooltip?: string  // Falls back to `fg`.
    onTooltipMuted?: string  // Faint text on a tooltip. Falls back to `fgMuted`.
    onTooltipGain?: string  // What a tooltip marks in color, for a light tooltip that needs deeper ones. Each falls back to its own color below.
    onTooltipLoss?: string
    onTooltipUncommon?: string
    onTooltipRare?: string
    onTooltipEpic?: string
    onTooltipLegendary?: string
    onBar?: string  // Text on a bar, over both its fill and its ground.
    barGround?: string  // The empty part of a bar.
    scrim?: string  // The dimming behind a popup.
    common?: string
    uncommon?: string
    rare?: string
    epic?: string
    legendary?: string
    health?: string
    mana?: string
    energy?: string
    xp?: string
    shield?: string
    gain?: string  // A number that got better. Falls back to `success`.
    loss?: string  // A number that got worse. Falls back to `danger`.
    art?: ThemeArt  // The theme's pictures, fonts, sizes and motion for the game kit.
}

// How a theme's pictures and fonts are fetched. A name is a `Resources` path in a Unity project, and one of the cart's files in an OJPlay cart, so the host says how to load one and the theme file stays the same.
ArtLoader {
    picture: (name: string) => Texture | Promise<Texture>
    font: (name: string) => Font | Promise<Font>
}

// One piece's pictures. Sizes are in the kit's units (one unit is one pixel at 1080p); a picture has `density` pixels to the unit.
ArtPiece {
    image: string
    slice?: Sides  // What must not stretch, from each edge. Leave it out for a picture drawn whole.
    outset?: Sides  // How far the picture reaches past the part's own box: a shadow, a glow, a corner that sticks out.
    pad?: Sides  // Room the part leaves inside its box for what it holds.
    over?: string
    down?: string
    on?: string  // Selected, or open.
    onOver?: string
    off?: string
    trim?: readonly Trim[]  // Strips that repeat along its sides, over the picture in every state: stitches, lace, holes.
}

// How a theme shapes a bar's fill.
BarShape {
    step?: number  // The fill in blocks this wide, with this gap.
    gap?: number
    lean?: number  // Leans the blocks, in units from top to bottom.
}

// The shade over a slot that is not ready.
CooldownLook {
    color: string
    opacity: number
    radius: number  // How round its corners are, for a slot with round ones.
    ground?: string  // A round disc of this color behind the seconds, for pictures too light or busy to read them on.
}

// Where a part comes from when it appears, and how it settles.
Entrance {
    ms: number
    ease: "out" | "back" | "steps"  // `steps` jumps in a few frames, for pixel art. `back` goes a little past and returns.
    scale?: number
    x?: number
    y?: number
    rotate?: number
}

// Sizes the kit lays its parts out with, in units. Each has a default.
KitMetrics {
    fontStep: number  // Sizes of words set by a part are rounded to a multiple of this, for a font made of whole pixels. 0 leaves them.
    slot: number
    slotGap: number
    bar: number
    title: number
    titleRise: number  // How much of the title stands above the window's top edge, for a ribbon or a crest.
    titleInset: number  // How far the title is held in from the window's sides.
    titleEnd: number  // How much shorter the title is at its right when there is a close button beside it.
    titleAlign: "center" | "left"
    titleGlint: Sides  // How far inside the title's box the `glint` stays, for a ribbon whose ends hang lower than its band.
    close: number
    closeAt: readonly [top: number, right: number]  // The close button's place from the window's top right corner.
    buttonSm: number
    buttonMd: number
    buttonLg: number
    tab: number
    tabGap: number
    tabOverlap: number  // How much a tab overlaps what it opens, so the two read as one shape.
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

// How a theme moves.
KitMotion {
    window: Entrance
    tooltip: Entrance
    toast: Entrance
    over: number  // A part's size under the pointer, and while held.
    down: number
    glint: { ms: number; ease: Entrance["ease"] }  // The `glint` piece's way across a title or a main button.
    sink: number  // How far a held button sinks.
}

// The active theme's art, loaded.
LoadedArt {
    piece: (name: PieceName) => ArtPiece | undefined
    has: (name: PieceName) => boolean  // Whether the theme draws this piece itself.
    picture: (name: string | undefined) => Texture | undefined
    item: (name: string) => Texture | undefined  // An item's picture, by the name the theme gives it.
    sign: (name: IconName, size: number) => { picture: Texture; size: number } | undefined  // The theme's own picture of a sign, and how large to draw it when a part asks for `size`.
    font: (role: TextRole) => Font | undefined
    text: (role: TextRole) => ViewStyle | undefined
    tone: (tone: SayTone) => ViewStyle | undefined
    metrics: KitMetrics
    motion: KitMotion
    titleMark: string | undefined
    ornaments: (place: OrnamentPlace) => readonly Ornament[]
    barShape: BarShape
    cooldown: CooldownLook
    density: number
}

// Something that sticks out of a part's frame: a bow, a strip of tape, a crest.
Ornament {
    image: string
    width: number
    height: number
    at: "topLeft" | "top" | "topRight" | "left" | "right" | "bottomLeft" | "bottom" | "bottomRight"  // Which corner or edge middle it is placed from.
    shift?: readonly [x: number, y: number]  // Moved from there, right and down. Default `[0, 0]`, centered on the edge or corner.
    rotate?: number
}

type OrnamentPlace = "window" | "panel" | "tooltip" | "toast" | "unitFrame" | "actionBar"

// Every part a theme can draw. A name a theme leaves out is drawn flat, from its color tokens.
type PieceName = | "window" | "title" | "crest" | "close" | "panel" | "inset" | "banner" | "divider" | "tooltip" | "toast" | "button" | "buttonPrimary" | "buttonDanger" | "iconButton" | "tab" | "tabSide" | "field" | "row" | "slot" | "slotCommon" | "slotUncommon" | "slotRare" | "slotEpic" | "slotLegendary" | "slotSelected" | "actionBar" | "keycap" | "badge" | "level" | "count" | "glint" | "barFrame" | "barGround" | "barFill" | "barTip" | "barLabel" | "portrait" | "unitFrame" | "aura" | "coin" | "checkbox" | "checkboxOn" | "radio" | "radioOn" | "switch" | "switchOn" | "knob" | "rail" | "railFill" | "thumb" | "scrollRail" | "scrollThumb"

// One number for all four sides, or `[top, right, bottom, left]`.
type Sides = number | readonly [number, number, number, number]

type TextRole = "title" | "head" | "body" | "label" | "small" | "count" | "number" | "button" | "tab" | "name"

// A theme's own drawing of the kit. Goes on `ThemeTokens.art`.
ThemeArt {
    folder?: string  // Put before every picture and font name, for example `Singtaa.RoyalTheme/`.
    density?: number  // Picture pixels to one unit. Default 2, exact at 4K.
    crisp?: boolean  // Draw pictures without smoothing, for pixel art.
    pieces: Partial<Record<PieceName, ArtPiece>>
    fonts?: { body?: string; title?: string; number?: string } & Partial<Record<TextRole, string>>  // Font names, loaded as the pictures are. A role with none of its own takes another's: `tab` the `button`'s, `head` the `title`'s, `count` the `number`'s, the rest `body`'s.
    text?: Partial<Record<TextRole, ViewStyle>>  // Each role's own size, spacing, outline and so on.
    tones?: Partial<Record<SayTone, ViewStyle>>  // What words of one color add to their role's look, such as an outline in the green button's own dark for `onPrimary`.
    metrics?: Partial<KitMetrics>
    titleMark?: string  // Put before a title's words, such as `//`, in the accent color.
    ornaments?: Partial<Record<OrnamentPlace, readonly Ornament[]>>
    motion?: Partial<KitMotion>
    barShape?: BarShape
    cooldown?: Partial<CooldownLook>
    items?: Readonly<Record<string, string>>  // Item pictures by name, for `ItemSlot` and friends.
    signs?: ThemeSigns
}

// The theme's own signs, in place of the kit's lines.
ThemeSigns {
    pictures: Partial<Record<IconName, string>>  // A picture for each sign, white on clear: a part gives it the color of its words. A name left out keeps its lines.
    size?: number  // How wide a picture is, in units. A `crisp` theme's signs are only drawn at whole multiples of it. Default 24.
}

// A small picture repeated along one side of a piece, a whole number of times. Its size is a guide: it gives a little so that it fits.
Trim {
    image: string
    on?: string  // The picture while the part is chosen.
    off?: string  // The picture while the part is disabled.
    width: number
    height: number
    side: "top" | "right" | "bottom" | "left"
    in?: number  // How far its outer edge lies inside the piece's box. Less than zero hangs out of it. Default 0.
    ends?: number | readonly [start: number, end: number]  // How much of the side stays free at its start and end, for corners. Default 0.
}

// What words stand on, or what they say: each has its color in the theme.
type SayTone = | "muted" | "accent" | "onTitle" | "onInset" | "onButton" | "onPrimary" | "onDanger" | "onTab" | "onTabSelected" | "onSelected" | "onTooltip" | "onTooltipMuted" | "onTooltipGain" | "onTooltipLoss" | "onTooltipUncommon" | "onTooltipRare" | "onTooltipEpic" | "onTooltipLegendary" | "onBar" | "gain" | "loss" | "common" | "uncommon" | "rare" | "epic" | "legendary"
```
