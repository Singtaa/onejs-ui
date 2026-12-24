import { useMemo, useRef, type ReactNode } from "react"
import { View, type ViewStyle } from "onejs-react"
import { Appear, Art, Glint, moveElement, Ornaments, padOf, useArt } from "../art"
import { Icon } from "../icons"
import { usePointerDrag } from "../drag"
import { useScreen, WindowContext } from "../screen"
import { Press } from "./Press"
import { Say } from "./Say"

export interface WindowProps {
    title?: string
    /** Shows a close button and is called when it is pressed. */
    onClose?: () => void
    /** Let the player move it by its title. Default false. */
    draggable?: boolean
    /** Drawn across the bottom, inside the frame. */
    footer?: ReactNode
    /** The cards of things in it stand beside it, and no higher than this many units under its top: for a neighbour whose upper part must stay in sight. */
    tipTop?: number
    width?: number
    height?: number
    style?: ViewStyle
    children?: ReactNode
}

/** A framed window with a title. It opens the way the theme moves. */
export function Window({ title, onClose, draggable = false, footer, tipTop, width, height, style, children }: WindowProps) {
    const art = useArt()
    const { metrics, motion } = art
    const { scale } = useScreen()
    const box = useRef<any>(null)
    const moved = useRef({ x: 0, y: 0 })
    const bar = useRef<any>(null)
    const drag = usePointerDrag(bar, {
        onMove: (dx, dy) => {
            moved.current = { x: moved.current.x + dx / scale, y: moved.current.y + dy / scale }
            moveElement(box.current, moved.current)
        },
    })
    const place = useMemo(() => ({ box, tips: tipTop === undefined ? undefined : { top: tipTop } }), [tipTop])
    const [closeTop, closeRight] = metrics.closeAt
    return (
        <Appear ref={box} from={motion.window} style={{ width, height, flexShrink: 0, ...style }}>
            <Art name="window" />
            {title !== undefined ? (
                <View
                    ref={bar}
                    {...(draggable ? drag : null)}
                    style={{ height: metrics.title, marginTop: -metrics.titleRise, marginLeft: metrics.titleInset, marginRight: metrics.titleInset + (onClose ? metrics.titleEnd : 0), flexShrink: 0, justifyContent: "center" }}
                >
                    <Art name="title" />
                    <Glint play={1} within={metrics.titleGlint} />
                    <View pickingMode="Ignore" style={{ flexDirection: "row", alignItems: "center", justifyContent: metrics.titleAlign === "left" ? "flex-start" : "center", ...padOf(art.piece("title"), 0) }}>
                        {art.titleMark ? <Say as="title" tone="accent" style={{ marginRight: 8 }}>{art.titleMark}</Say> : null}
                        <Say as="title">{title}</Say>
                    </View>
                </View>
            ) : null}
            <View style={{ flexGrow: 1, flexShrink: 1, ...padOf(art.piece("window"), 16) }}>
                <WindowContext.Provider value={place}>{children}</WindowContext.Provider>
                {footer ? <View style={{ flexShrink: 0, marginTop: "auto", paddingTop: 12, flexDirection: "row", alignItems: "center" }}>{footer}</View> : null}
            </View>
            <Ornaments place="window" />
            {onClose ? (
                <Press art="close" onClick={onClose} style={{ position: "absolute", top: closeTop, right: closeRight, width: metrics.close, height: metrics.close }}>
                    {art.has("close") ? null : <Icon name="close" size={metrics.close * 0.5} />}
                </Press>
            ) : null}
        </Appear>
    )
}
