import { useEffect, useRef, useState, type ReactNode } from "react"
import { ScrollView, View, type ViewStyle } from "onejs-react"
import { getFocusedElement, isWithin, useFocusVisible } from "../../foundation/focus"
import { Art, HOST_CLASS, moveElement, useArt } from "../art"
import { usePointerDrag } from "../drag"
import { useScreen } from "../screen"
import { scrolledBy, scrollToShow, thumbOf } from "./thumb"

export interface ScrollAreaProps {
    height?: number
    /** Room between what scrolls and the bar. Default 10. */
    gap?: number
    style?: ViewStyle
    children?: ReactNode
}

/** Kept in view beyond the part with the focus. Unity moves the focus only to a part that shows, so the next one has to peek in. */
const PEEK = 24

/** Content that scrolls, with the theme's own scrollbar: wheel, touch, a thumb to drag, and the focus of keys and gamepads, which it follows. */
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
        const track = () => {
            const offset = scroller?.value ?? 0
            if (offset !== last) {
                last = offset
                const now = thumbOf(offset, live.current.view, live.current.content)
                if (now) moveElement(thumb.current, { y: now.at })
            }
            frame = requestAnimationFrame(track)
        }
        track()
        return () => cancelAnimationFrame(frame)
    }, [scrolls, range])

    const scrollBy = (by: number) => {
        const { view: seen, content } = live.current
        const scroller = view.current?.verticalScroller
        if (!scroller) return
        const to = scrolledBy(scroller.value, by, seen, content)
        if (to !== scroller.value) scroller.value = to
    }

    const drag = usePointerDrag(thumb, {
        onMove: (_dx, dy) => scrollBy(dy / scale * (live.current.content / live.current.view)),
    })

    // Not for a pointer: the part would move away under the press.
    const { modality } = useFocusVisible()
    const byKeys = useRef(true)
    byKeys.current = modality === "keyboard"
    const showing = useRef(0)
    const showFocused = (tries = 5) => {
        const focused = byKeys.current ? getFocusedElement() : null
        if (!focused || !isWithin(view.current, focused)) return
        const part = focused.worldBound
        // A part that has just come in takes the focus before it has a place.
        if (!(part.height > 0)) {
            if (tries > 0) showing.current = requestAnimationFrame(() => showFocused(tries - 1))
            return
        }
        const seen = view.current.worldBound
        scrollBy(scrollToShow((part.y - seen.y) / scale, part.height / scale, seen.height / scale, PEEK))
    }
    // The panel names the new part only once the event is over, so it is read on the next frame.
    const follow = () => {
        cancelAnimationFrame(showing.current)
        showing.current = requestAnimationFrame(() => showFocused())
    }
    // Also when the player goes from the mouse to the keys: the part pressed last may be half hidden.
    useEffect(() => {
        follow()
        return () => cancelAnimationFrame(showing.current)
    }, [modality])

    return (
        <View style={{ flexDirection: "row", flexGrow: height === undefined ? 1 : 0, flexShrink: 1, height, ...style }}>
            <ScrollView
                ref={view}
                horizontalScrollerVisibility="Hidden"
                verticalScrollerVisibility="Hidden"
                mouseWheelScrollSize={6}
                onFocusIn={follow}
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
