import { View, type ViewStyle } from "onejs-react"
import { useArt } from "../art"
import { Icon, type IconName } from "../icons"
import { Press } from "./Press"
import { Say } from "./Say"

export interface TabItem {
    value: string
    label?: string
    icon?: IconName
    disabled?: boolean
}

export interface TabsProps {
    items: readonly TabItem[]
    value: string
    onChange: (value: string) => void
    /** Along the top of what they open, or down its side. */
    side?: "top" | "side"
    /** Share the row's width equally. Default true along the top. */
    fill?: boolean
    style?: ViewStyle
}

/** Tabs. The chosen one lies over the panel's edge where the theme joins them. */
export function Tabs({ items, value, onChange, side = "top", fill = side === "top", style }: TabsProps) {
    const { metrics } = useArt()
    const top = side === "top"
    return (
        <View style={{ flexDirection: top ? "row" : "column", flexShrink: 0, alignItems: top ? "flex-end" : "stretch", ...(top ? { marginBottom: -metrics.tabOverlap } : { marginRight: -metrics.tabOverlap }), ...style }}>
            {items.map((item, i) => {
                const chosen = item.value === value
                const gap = i === 0 ? 0 : metrics.tabGap
                return (
                    <Press
                        key={item.value}
                        art={top ? "tab" : "tabSide"}
                        selected={chosen}
                        disabled={item.disabled}
                        still={chosen}
                        onClick={() => { if (!chosen) onChange(item.value) }}
                        style={{
                            height: metrics.tab, paddingLeft: 18, paddingRight: 18,
                            ...(fill ? { flexGrow: 1, flexBasis: 0 } : null),
                            ...(top ? { marginLeft: gap } : { marginTop: gap }),
                        }}
                    >
                        {item.icon ? <Icon name={item.icon} size={24} tone={item.disabled ? "muted" : chosen ? "onTabSelected" : "onTab"} /> : null}
                        {item.label ? <Say as="tab" tone={item.disabled ? "muted" : chosen ? "onTabSelected" : "onTab"} style={item.icon ? { marginLeft: 8 } : undefined}>{item.label}</Say> : null}
                    </Press>
                )
            })}
        </View>
    )
}
