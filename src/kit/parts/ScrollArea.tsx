import { useEffect, useRef, useState, type ReactNode } from "react"
import { ScrollView, View, type ViewStyle } from "onejs-react"
import { Art, HOST_CLASS, moveElement, useArt } from "../art"
import { usePointerDrag } from "../drag"
import { useScreen } from "../screen"
import { thumbOf } from "./thumb"

export interface ScrollAreaProps {
    height?: number
    /** Room between what scrolls and the bar. Default 10. */
    gap?: number
    style?: ViewStyle
    children?: ReactNode
}

/** Content that scrolls, with the theme's own scrollbar: wheel, touch, and a thumb to drag. */
export function ScrollArea({ height, gap = 10, style, children }: ScrollAreaProps) {
    const { metrics } = useArt()
    const { scale } = useScreen()
    const view = useRef<any>(null)
    const thumb = useRef<any>(null)
    const [range, setRange] = useState({ view: 0, content: 0 })
    const live = useRef(range)
    live.current = range
    const bar = thumbOf(0, range.view, range.content)

    // The thumb follows the scroll by style. One number is read a frame, and only while there is something to scroll.
    const scrolls = bar !== null
    useEffect(() => {
        if (!scrolls) return
        let frame = 0
        let last = -1
        const scroller = view.current?.verticalScroller
        const follow = () => {
            const offset = scroller?.value ?? 0
            if (offset !== last) {
                last = offset
                const now = thumbOf(offset, live.current.view, live.current.content)
                if (now) moveElement(thumb.current, { y: now.at })
            }
            frame = requestAnimationFrame(follow)
        }
        follow()
        return () => cancelAnimationFrame(frame)
    }, [scrolls, range])

    const drag = usePointerDrag(thumb, {
        onMove: (_dx, dy) => {
            const { view: seen, content } = live.current
            const scroller = view.current?.verticalScroller
            if (scroller) scroller.value += dy / scale * (content / seen)
        },
    })

    return (
        <View style={{ flexDirection: "row", flexGrow: height === undefined ? 1 : 0, flexShrink: 1, height, ...style }}>
            <ScrollView
                ref={view}
                horizontalScrollerVisibility="Hidden"
                verticalScrollerVisibility="Hidden"
                mouseWheelScrollSize={6}
                onGeometryChanged={(e) => { const h = e.newRect.height; if (e.target === e.currentTarget) setRange((now) => now.view === h ? now : { ...now, view: h }) }}
                style={{ flexGrow: 1, flexShrink: 1 }}
            >
                <View onGeometryChanged={(e) => { const h = e.newRect.height; if (e.target === e.currentTarget) setRange((now) => now.content === h ? now : { ...now, content: h }) }} style={{ flexShrink: 0 }}>{children}</View>
            </ScrollView>
            {bar === null ? null : (
                <View style={{ width: metrics.scroll, marginLeft: gap, flexShrink: 0 }}>
                    <Art name="scrollRail" round={metrics.scroll / 2} />
                    <View ref={thumb} className={HOST_CLASS} {...drag} style={{ position: "absolute", left: 0, right: 0, top: 0, height: bar.length }}><Art name="scrollThumb" round={metrics.scroll / 2} /></View>
                </View>
            )}
        </View>
    )
}
