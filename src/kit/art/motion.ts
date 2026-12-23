import type { Entrance } from "./types"

/** How far along an entrance is, from 0 to 1 (`back` passes 1 on the way), at a part `t` of its time. */
export function eased(ease: Entrance["ease"], t: number): number {
    if (t <= 0) return 0
    if (t >= 1) return 1
    if (ease === "steps") return Math.floor(t * 4) / 4
    const left = 1 - t
    if (ease === "back") return 1 - 2.7 * left * left * left + 1.7 * left * left
    return 1 - left * left * left
}

/** Where a part stands `t` of the way into its entrance. */
export function entranceAt(from: Entrance, t: number): { opacity: number; scale: number; x: number; y: number; rotate: number } {
    const left = 1 - eased(from.ease, t)
    const away = (by: number | undefined) => left === 0 ? 0 : (by ?? 0) * left
    return {
        opacity: Math.min(1, Math.max(0, from.ease === "steps" ? (t > 0 ? 1 : 0) : t * 2)),
        scale: 1 - (1 - (from.scale ?? 1)) * left,
        x: away(from.x),
        y: away(from.y),
        rotate: away(from.rotate),
    }
}
