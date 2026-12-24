import { useContext, useRef } from "react"
import { View, type ViewStyle } from "onejs-react"
import { Art, padOf, useArt } from "../art"
import { Icon } from "../icons"
import { useScreen, WindowContext } from "../screen"
import { Say } from "./Say"

export interface StatProps {
    label: string
    value: number
    /** What it would be with the item the player points at: shown as 3 > 13. */
    next?: number
    /** What it does, shown when the player points at it. */
    text?: string
    /** Which thing gives how much of it. */
    from?: readonly { name: string; value: number }[]
    style?: ViewStyle
}

/** One of a player's numbers: its label, and when pointed at what it does and where it comes from. */
export function Stat({ label, value, next, text, from = [], style }: StatProps) {
    const { showTip, hideTip } = useScreen()
    const { piece } = useArt()
    const window = useContext(WindowContext)
    const ref = useRef<any>(null)
    const changed = next !== undefined && next !== value
    const tone = changed ? next > value ? "gain" : "loss" : "onInset"
    const card = (
        <View pickingMode="Ignore" style={{ width: 270, ...padOf(piece("tooltip"), 16) }}>
            <Art name="tooltip" />
            <Say as="name" tone="onTooltip">{label}</Say>
            {text ? <Say as="small" tone="onTooltipMuted" style={{ marginTop: 4, whiteSpace: "normal" }}>{text}</Say> : null}
            {from.length ? <View style={{ height: 8 }} /> : null}
            {from.map((one) => (
                <View key={one.name} style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 2 }}>
                    <Say as="small" tone="onTooltip">{one.name}</Say>
                    <Say as="small" tone="onTooltip">{one.value}</Say>
                </View>
            ))}
        </View>
    )
    const tells = text !== undefined || from.length > 0
    return (
        <View
            ref={ref}
            onPointerEnter={tells ? () => showTip(ref.current, card, window?.box.current, window?.tips) : undefined}
            onPointerLeave={tells ? () => hideTip(ref.current) : undefined}
            style={{ alignItems: "center", ...style }}
        >
            <View pickingMode="Ignore" style={{ flexDirection: "row", alignItems: "center" }}>
                <Say as="title" tone="onInset">{value}</Say>
                {changed ? <><Icon name="right" size={20} tone="muted" style={{ marginLeft: 4, marginRight: 4 }} /><Say as="title" tone={tone}>{next}</Say></> : null}
            </View>
            <Say as="label" tone="muted">{label}</Say>
        </View>
    )
}
