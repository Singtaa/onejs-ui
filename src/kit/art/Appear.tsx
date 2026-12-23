import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react"
import { View, type ViewProps } from "onejs-react"
import { entranceAt } from "./motion"
import { moveElement } from "./move"
import type { Entrance } from "./types"

export interface AppearProps extends ViewProps {
    ref?: RefObject<any>
    from: Entrance
    children?: ReactNode
}

/** A box that arrives the way the theme says. It moves by style, so nothing re-renders while it does. */
export function Appear({ ref, from, children, style, ...rest }: AppearProps) {
    const own = useRef<any>(null)
    const box = ref ?? own
    const entrance = useRef(from)
    useLayoutEffect(() => {
        const { ms } = entrance.current
        let frame = 0
        let start = 0
        const show = (t: number) => {
            const now = entranceAt(entrance.current, t)
            moveElement(box.current, { ...now, rotate: entrance.current.rotate === undefined ? undefined : now.rotate })
        }
        const step = (time: number) => {
            if (start === 0) start = time
            const t = ms <= 0 ? 1 : Math.min(1, (time - start) / ms)
            show(t)
            frame = t < 1 ? requestAnimationFrame(step) : 0
        }
        show(0)
        frame = requestAnimationFrame(step)
        return () => cancelAnimationFrame(frame)
    }, [box])
    return <View ref={box} style={style} {...rest}>{children}</View>
}
