import { View, type ViewStyle } from "onejs-react"
import { Art, useArt } from "../art"
import { Say } from "./Say"

/** A key or a gamepad button, for a hint: `<KeyCap of="E" />`. */
export function KeyCap({ of, size, style }: { of: string; size?: number; style?: ViewStyle }) {
    const { metrics } = useArt()
    const side = size ?? metrics.keycap
    return (
        <View pickingMode="Ignore" style={{ height: side, minWidth: side, paddingLeft: of.length > 1 ? 8 : 0, paddingRight: of.length > 1 ? 8 : 0, alignItems: "center", justifyContent: "center", flexShrink: 0, ...style }}>
            <Art name="keycap" />
            <Say as="small" tone="onButton" align="center" style={{ fontSize: Math.max(side * 0.54, metrics.fontStep * 2) }}>{of}</Say>
        </View>
    )
}

/** What a key does: the key, then the words. */
export function KeyHint({ of, children, style }: { of: string; children: string; style?: ViewStyle }) {
    return (
        <View pickingMode="Ignore" style={{ flexDirection: "row", alignItems: "center", ...style }}>
            <KeyCap of={of} />
            <Say as="small" tone="muted" style={{ marginLeft: 8 }}>{children}</Say>
        </View>
    )
}
