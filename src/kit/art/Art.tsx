import { useLayoutEffect, useRef } from "react"
import { View, type Texture, type ViewStyle } from "onejs-react"
import { cx } from "../../utils/cx"
import { useArt } from "./context"
import { repeatEvery } from "./move"
import { sides, type ArtPiece, type PieceName, type Trim } from "./types"
import styles from "./Art.module.uss"

/** Class for an element whose `Art` answers hover, press and the focus ring. */
export const HOST_CLASS = styles.host
/** Class for a root that shows no focus ring yet. */
export const QUIET_CLASS = styles.quiet
export const PRESSED_CLASS = styles.pressed
/** Class for a small part inside such an element, whose `Art` answers with it: the thumb of a slider. */
export const INNER_CLASS = styles.inner

const FLAT: Partial<Record<PieceName, string>> = {
    window: styles.window, title: styles.title, inset: styles.inset, field: styles.inset, tooltip: styles.tooltip,
    buttonPrimary: styles.primary, buttonDanger: styles.danger, close: styles.bare, row: styles.bare, crest: styles.bare,
    slot: styles.inset, slotCommon: cx(styles.inset, styles.common), slotUncommon: cx(styles.inset, styles.uncommon),
    slotRare: cx(styles.inset, styles.rare), slotEpic: cx(styles.inset, styles.epic), slotLegendary: cx(styles.inset, styles.legendary),
    slotSelected: styles.outline, barFrame: styles.frame, barFill: styles.fill, railFill: styles.selected,
    radio: styles.inset, radioOn: styles.selected, checkboxOn: styles.selected,
    switch: styles.inset, switchOn: styles.selected,
    knob: styles.fill, rail: styles.inset, thumb: styles.fill,
    scrollRail: styles.inset, badge: styles.danger,
}

export interface ArtProps {
    name: PieceName
    /** Selected, or open. */
    on?: boolean
    disabled?: boolean
    /** Multiplies the picture's color, for one gray picture in many colors. */
    tint?: string
    /** Corner radius when it is drawn flat, for round and pill shaped parts. */
    round?: number
    /** For a part that is pressed: while it is held, a theme with no held picture of it shows its resting picture darker. */
    shades?: boolean
    /** Added to every layer. */
    style?: ViewStyle
}

/** What a held part's resting picture is multiplied with when the theme has none of it held. Darker than this, white parts look switched off. */
const HELD = "#dcdcdc"

/**
 * One piece of the theme, filling the element it is in, behind what comes after
 * it. Put it first inside an element with `HOST_CLASS` and it follows that
 * element's hover, press and focus on its own, without a render.
 */
export function Art({ name, on = false, disabled = false, tint, round, shades = false, style }: ArtProps) {
    const art = useArt()
    const piece = art.piece(name)
    if (piece === undefined) {
        return (
            <View
                pickingMode="Ignore"
                className={cx(styles.layer, styles.flat, FLAT[name], on ? styles.selected : undefined, shades && !disabled ? styles.shades : undefined)}
                style={{ ...(disabled ? { opacity: 0.5 } : null), ...(tint ? { backgroundColor: tint } : null), ...(round === undefined ? null : { borderRadius: round }), ...style }}
            />
        )
    }
    const base = artStyle(piece, art.density, tint, style)
    const rest = art.picture(disabled ? piece.off : on ? piece.on : undefined) ?? art.picture(piece.image)
    const over = disabled ? undefined : art.picture(on ? piece.onOver : piece.over)
    // The held picture is the resting part pressed in; a chosen one with a picture of its own keeps it.
    const answers = !disabled && !(on && piece.on !== undefined)
    const drawn = answers ? art.picture(piece.down) : undefined
    const shaded = answers && shades && drawn === undefined
    // Not the hovered picture: its glow would turn into a gray edge.
    const down = shaded ? rest : drawn
    const grayed = disabled && piece.off === undefined
    return (
        <>
            <Layer picture={rest} style={grayed ? { ...base, opacity: 0.45 } : base} className={cx(over ? styles.hidesOver : undefined, down ? styles.hidesDown : undefined)} />
            {over ? <Layer picture={over} style={base} className={cx(styles.over, down ? styles.hidesDown : undefined)} /> : null}
            {down ? <Layer picture={down} style={shaded ? { ...base, unityBackgroundImageTintColor: tint ?? HELD } : base} className={styles.down} /> : null}
            {piece.trim?.map((trim, i) => <Strip key={i} trim={trim} picture={art.picture(disabled ? trim.off : on ? trim.on : undefined) ?? art.picture(trim.image)} opacity={grayed ? 0.45 : 1} />)}
        </>
    )
}

function Layer({ picture, style, className }: { picture: Texture | undefined; style: ViewStyle; className?: string }) {
    return <View pickingMode="Ignore" className={cx(styles.layer, className)} style={{ ...style, backgroundImage: picture }} />
}

function artStyle(piece: ArtPiece, density: number, tint: string | undefined, extra: ViewStyle | undefined): ViewStyle {
    const [top, right, bottom, left] = sides(piece.outset)
    const style: ViewStyle = { top: -top, right: -right, bottom: -bottom, left: -left }
    if (piece.slice !== undefined) {
        const [sliceTop, sliceRight, sliceBottom, sliceLeft] = sides(piece.slice)
        style.unitySliceTop = Math.round(sliceTop * density)
        style.unitySliceRight = Math.round(sliceRight * density)
        style.unitySliceBottom = Math.round(sliceBottom * density)
        style.unitySliceLeft = Math.round(sliceLeft * density)
        style.unitySliceScale = 1 / density
    }
    if (tint !== undefined) style.unityBackgroundImageTintColor = tint
    return extra === undefined ? style : { ...style, ...extra }
}

function Strip({ trim, picture, opacity }: { trim: Trim; picture: Texture | undefined; opacity: number }) {
    const { width, height, side, in: inside = 0, ends = 0 } = trim
    const ref = useRef<any>(null)
    useLayoutEffect(() => repeatEvery(ref.current, width, height), [width, height])
    const [start, end] = typeof ends === "number" ? [ends, ends] : ends
    const across = side === "top" || side === "bottom"
    return (
        <View
            ref={ref}
            pickingMode="Ignore"
            className={across ? styles.trimAcross : styles.trimDown}
            style={{ ...(across ? { left: start, right: end, height } : { top: start, bottom: end, width }), [side]: inside, opacity, backgroundImage: picture }}
        />
    )
}

/** The padding a piece asks for, as a style. */
export function padOf(piece: ArtPiece | undefined, fallback: number): ViewStyle {
    const [paddingTop, paddingRight, paddingBottom, paddingLeft] = sides(piece?.pad ?? fallback)
    return { paddingTop, paddingRight, paddingBottom, paddingLeft }
}

/** The keyboard and gamepad ring. Last inside an element with `HOST_CLASS`. */
export function FocusRing({ radius }: { radius?: number }) {
    const { metrics } = useArt()
    const round = radius ?? metrics.ringRadius
    return (
        <View pickingMode="Ignore" className={styles.ring} style={{ borderRadius: round }}>
            <View pickingMode="Ignore" className={styles.ringLine} style={{ borderRadius: round === 0 ? 0 : round + 2 }} />
        </View>
    )
}
