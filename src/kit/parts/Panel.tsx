import type { ReactNode } from "react"
import { View, type ViewProps } from "onejs-react"
import type { ElementRef } from "../../utils/elementRef"
import { Art, Ornaments, padOf, useArt } from "../art"

export interface PanelProps extends Omit<ViewProps, "ref"> {
    ref?: ElementRef<"View">
    /** `raised` is a frame of its own, `inset` is sunk into what it is in, `plain` only spaces its content. */
    kind?: "raised" | "inset" | "plain"
    children?: ReactNode
}

/** A framed area. */
export function Panel({ kind = "raised", children, style, ...rest }: PanelProps) {
    const art = useArt()
    const piece = kind === "inset" ? "inset" : "panel"
    return (
        <View style={{ ...padOf(kind === "plain" ? undefined : art.piece(piece), 12), ...style }} {...rest}>
            {kind === "plain" ? null : <Art name={piece} />}
            {children}
            {kind === "raised" ? <Ornaments place="panel" /> : null}
        </View>
    )
}
