import { useEffect, useRef, useState } from "react"
import { View, useDrawing } from "onejs-react"
import { useArt } from "../art"
import { shortTime } from "./blocks"
import { Say } from "./Say"

/** A wait that started at `start` (from `performance.now()`) and lasts `ms`. */
export interface CooldownTime { start: number; ms: number }

/** Whether a wait is still running. Renders once more when it ends. */
export function useCooling(time: CooldownTime | null | undefined): boolean {
    const [, wake] = useState(0)
    const left = time ? time.start + time.ms - performance.now() : 0
    useEffect(() => {
        if (left <= 0) return
        const timer = setTimeout(() => wake((n) => n + 1), left + 1)
        return () => clearTimeout(timer)
        // Restarted only by a new wait: `left` itself shrinks with every render.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [time?.start, time?.ms])
    return left > 0
}

/** A wait this short is over before its figures can be read. */
const TOO_SHORT_TO_READ = 1500

/** The dark clock hand over a slot that is not ready, with the seconds left when the wait is long enough to read them. */
export function CooldownShade({ time, size, inset = 4 }: { time: CooldownTime; size: number; inset?: number }) {
    const { cooldown: look } = useArt()
    const ref = useRef<any>(null)
    const [words, setWords] = useState(() => shortTime(time.start + time.ms - performance.now()))
    const figures = time.ms >= TOO_SHORT_TO_READ
    const side = size - inset * 2
    const disc = size * 0.56
    const edge = (side - disc) / 2
    useDrawing(ref, (p) => {
        const left = Math.max(0, time.start + time.ms - performance.now())
        const now = shortTime(left)
        if (figures && now !== words) setWords(now)
        if (left <= 0) return
        const turn = Math.PI * 2 * (1 - left / time.ms)
        const half = side / 2
        p.fillColor(look.color, look.opacity).beginPath().moveTo(half, half)
        for (const [x, y] of shadeCorners(turn, half)) p.lineTo(x, y)
        p.closePath().fill()
    }, "frame")
    return (
        <View pickingMode="Ignore" style={{ position: "absolute", left: inset, top: inset, width: side, height: side, justifyContent: "center", ...(look.radius > 0 ? { borderRadius: look.radius, overflow: "hidden" } : null) }}>
            <View ref={ref} pickingMode="Ignore" style={{ position: "absolute", left: 0, top: 0, width: side, height: side }} />
            {figures && look.ground ? <View pickingMode="Ignore" style={{ position: "absolute", left: edge, top: edge, width: disc, height: disc, borderRadius: disc / 2, backgroundColor: look.ground }} /> : null}
            {figures ? <Say as="count" align="center" style={{ fontSize: side * 0.36 }}>{words}</Say> : null}
        </View>
    )
}

/** The square's outline from the hand at `turn`, clockwise, back to the top. */
export function shadeCorners(turn: number, half: number): [number, number][] {
    const edge = (angle: number): [number, number] => {
        const x = Math.sin(angle), y = -Math.cos(angle)
        const reach = half / Math.max(Math.abs(x), Math.abs(y))
        return [half + x * reach, half + y * reach]
    }
    const corners = [1, 3, 5, 7].map((n) => n * Math.PI / 4).filter((angle) => angle > turn)
    return [turn, ...corners, Math.PI * 2].map(edge)
}
