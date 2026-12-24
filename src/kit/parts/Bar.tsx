import { useRef, useState } from "react"
import { View, useDrawing, type ViewStyle } from "onejs-react"
import { cx } from "../../utils/cx"
import { thousands } from "../../utils/thousands"
import { useTheme } from "../../theme"
import { withKitTokens } from "../../theme/kitTokens"
import { Art, padOf, sides, useArt, type BarShape } from "../art"
import { blocksOf } from "./blocks"
import { Say } from "./Say"
import styles from "./parts.module.uss"

export type BarKind = "health" | "mana" | "energy" | "xp" | "shield"

export interface BarProps {
    value: number
    max: number
    kind?: BarKind
    /** A colour of your own, in place of the kind's. */
    color?: string
    /** Words on the bar. `true` shows the value and the maximum. */
    label?: boolean | string
    height?: number
    /** Leave a pale trail behind when the value drops. Default true. */
    trail?: boolean
    style?: ViewStyle
}

const whole = (value: number) => thousands(Math.round(value))

/** How full something is: health, a craft in progress, a road to the next level. */
export function Bar({ value, max, kind = "health", color, label = false, height, trail = true, style }: BarProps) {
    const art = useArt()
    const { tokens } = useTheme()
    const { [kind]: own, barGround } = withKitTokens(tokens)
    const paint = color ?? own!
    const part = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0
    const tall = height ?? art.metrics.bar
    const [top, right, bottom, left] = sides(art.piece("barFrame")?.pad ?? 0)
    const ground = art.has("barGround")
    const words = label === true ? `${whole(value)} / ${whole(max)}` : label
    // Each picture is as long as the whole bar and slides, so its end is never squeezed.
    const slide = { translate: [`${(part - 1) * 100}%`, 0] as [string, number] }
    return (
        <View pickingMode="Ignore" style={{ height: tall, flexShrink: 0, justifyContent: "center", ...style }}>
            {ground ? <Art name="barGround" /> : null}
            <View pickingMode="Ignore" className={cx(styles.track, ground ? undefined : styles.ground)} style={{ position: "absolute", top, right, bottom, left, borderRadius: art.has("barFrame") ? 0 : tall / 2 }}>
                {art.barShape.step ? <Blocks part={part} color={paint} shape={art.barShape} /> : (
                    <>
                        {trail ? <View pickingMode="Ignore" className={styles.trail} style={{ ...slide, backgroundColor: paint }} /> : null}
                        <View pickingMode="Ignore" className={styles.fill} style={slide}><Art name="barFill" tint={paint} /></View>
                    </>
                )}
            </View>
            <Art name="barFrame" style={art.has("barFrame") ? undefined : { borderRadius: tall / 2 }} />
            {words ? <Label plain={art.barShape.step ? barGround : undefined} size={Math.max(12, Math.min(18, tall * 0.62))}>{words}</Label> : null}
        </View>
    )
}

/** A bar's words, on the theme's plate, or on a `plain` one of this colour: the gaps between blocks would cut through them. */
function Label({ plain, size, children }: { plain?: string; size: number; children: string }) {
    const art = useArt()
    const drawn = art.has("barLabel")
    const plate: ViewStyle = drawn ? padOf(art.piece("barLabel"), 8) : { paddingLeft: 8, paddingRight: 8, backgroundColor: plain }
    return (
        <View pickingMode="Ignore" style={{ alignSelf: "center", flexShrink: 0, ...plate }}>
            {drawn ? <Art name="barLabel" /> : null}
            <Say as="count" tone="onBar" align="center" style={{ fontSize: size }}>{children}</Say>
        </View>
    )
}

function Blocks({ part, color, shape }: { part: number; color: string; shape: BarShape }) {
    const ref = useRef<any>(null)
    const [size, setSize] = useState({ width: 0, height: 0 })
    useDrawing(ref, (p) => {
        const lean = shape.lean ?? 0
        for (const block of blocksOf(size.width - lean, part, shape.step ?? 8, shape.gap ?? 2)) {
            p.fillColor(color, block.lit ? 1 : 0.16).beginPath()
                .moveTo(block.x + lean, 0).lineTo(block.x + block.width + lean, 0).lineTo(block.x + block.width, size.height).lineTo(block.x, size.height).closePath().fill()
        }
    }, [size.width, size.height, part, color, shape])
    return <View ref={ref} pickingMode="Ignore" onGeometryChanged={(e) => setSize({ width: e.newRect.width, height: e.newRect.height })} style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }} />
}
