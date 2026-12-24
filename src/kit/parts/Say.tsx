import type { ReactNode } from "react"
import { Text, type ViewStyle } from "onejs-react"
import { cx } from "../../utils/cx"
import { useArt, type TextRole } from "../art"
import styles from "./Say.module.uss"

export type SayTone =
    | "muted" | "accent" | "onTitle" | "onInset" | "onButton" | "onPrimary" | "onDanger" | "onTab" | "onSelected"
    | "onTooltip" | "onTooltipMuted" | "onTooltipGain" | "onTooltipLoss"
    | "onTooltipUncommon" | "onTooltipRare" | "onTooltipEpic" | "onTooltipLegendary" | "onBar" | "gain" | "loss" | "common" | "uncommon" | "rare" | "epic" | "legendary"

export interface SayProps {
    /** What the words are for. The theme gives each role its font, size and outline. Default `label`. */
    as?: TextRole
    tone?: SayTone
    align?: "left" | "center" | "right"
    style?: ViewStyle
    children?: ReactNode
}

/** Words, in the theme's font for what they are for. */
export function Say({ as = "label", tone, align, style, children }: SayProps) {
    const art = useArt()
    const font = art.font(as)
    const step = art.metrics.fontStep
    const size = step > 0 && typeof style?.fontSize === "number" ? { fontSize: Math.max(1, Math.round(style.fontSize / step)) * step } : null
    return (
        <Text
            pickingMode="Ignore"
            className={cx(styles.say, styles[as], tone ? styles[tone] : undefined, align === "center" ? styles.center : align === "right" ? styles.right : undefined)}
            style={{ ...(font ? { fontFamily: font } : null), ...art.text(as), ...style, ...size }}
            text={wordsOf(children)}
        />
    )
}

function wordsOf(children: ReactNode): string {
    if (Array.isArray(children)) return children.map(wordsOf).join("")
    return children === null || children === undefined || typeof children === "boolean" ? "" : String(children)
}
