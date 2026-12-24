import { useRef } from "react"
import { View, Painter, useDrawing, type ViewStyle } from "onejs-react"
import { useTheme } from "../../theme"
import { useArt } from "../art"
import { withKitTokens } from "../../theme/kitTokens"
import { ICONS, type IconName, type IconShape } from "./paths"
import { tracePath } from "./draw"

export type IconTone = "fg" | "muted" | "accent" | "onTitle" | "onInset" | "onSlot" | "onButton" | "onPrimary" | "onDanger" | "onTab" | "onTabSelected" | "onSelected" | "onTooltip" | "gain" | "loss"

export interface IconProps {
    name: IconName
    size?: number
    tone?: IconTone
    /** A colour of your own, in place of `tone`. */
    color?: string
    /** Line thickness on the 24 unit grid. Default 2. A theme's own picture has none. */
    weight?: number
    style?: ViewStyle
}

/** One of the kit's signs: the theme's own picture of it, or lines, which are sharp at any size. */
export function Icon({ name, size = 24, tone = "fg", color, weight = 2, style }: IconProps) {
    const { tokens } = useTheme()
    const paint = color ?? toneColor(withKitTokens(tokens), tone)
    const own = useArt().sign(name, size)
    if (own === undefined) return <Lines name={name} size={size} paint={paint} weight={weight} style={style} />
    const from = Math.round((size - own.size) / 2)
    return (
        <View pickingMode="Ignore" style={{ width: size, height: size, flexShrink: 0, ...style }}>
            <View pickingMode="Ignore" style={{ position: "absolute", left: from, top: from, width: own.size, height: own.size, backgroundImage: own.picture, unityBackgroundImageTintColor: paint }} />
        </View>
    )
}

function Lines({ name, size, paint, weight, style }: { name: IconName; size: number; paint: string; weight: number; style?: ViewStyle }) {
    const ref = useRef<any>(null)
    useDrawing(ref, (p) => {
        const shape: IconShape = ICONS[name]
        const scale = size / 24
        if (shape.fill) {
            p.fillColor(paint).beginPath()
            tracePath(p, shape.fill, scale)
            p.fill()
        }
        if (shape.line) {
            p.strokeColor(paint).lineWidth(weight * scale).lineCap(Painter.LineCap.Round).lineJoin(Painter.LineJoin.Round).beginPath()
            tracePath(p, shape.line, scale)
            p.stroke()
        }
    }, [name, size, paint, weight])
    return <View ref={ref} pickingMode="Ignore" style={{ width: size, height: size, flexShrink: 0, ...style }} />
}

function toneColor(theme: ReturnType<typeof withKitTokens>, tone: IconTone): string {
    if (tone === "muted") return theme.fgMuted
    return theme[tone]!
}
