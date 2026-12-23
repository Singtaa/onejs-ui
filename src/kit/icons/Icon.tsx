import { useRef } from "react"
import { View, Painter, useDrawing, type ViewStyle } from "onejs-react"
import { useTheme } from "../../theme"
import { withKitTokens } from "../../theme/kitTokens"
import { ICONS, type IconName, type IconShape } from "./paths"
import { tracePath } from "./draw"

export type IconTone = "fg" | "muted" | "accent" | "onTitle" | "onInset" | "onButton" | "onPrimary" | "onDanger" | "onTab" | "onSelected" | "onTooltip"

export interface IconProps {
    name: IconName
    size?: number
    tone?: IconTone
    /** A colour of your own, in place of `tone`. */
    color?: string
    /** Line thickness on the 24 unit grid. Default 2. */
    weight?: number
    style?: ViewStyle
}

/** One of the kit's signs, drawn as lines, so it is sharp at any size. */
export function Icon({ name, size = 24, tone = "fg", color, weight = 2, style }: IconProps) {
    const ref = useRef<any>(null)
    const { tokens } = useTheme()
    const paint = color ?? toneColor(withKitTokens(tokens), tone)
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
    if (tone === "accent") return theme.selected!
    return theme[tone]!
}
