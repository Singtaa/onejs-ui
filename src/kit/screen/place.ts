export interface Box { x: number; y: number; width: number; height: number }

/** The size of the kit's own space for a window, and how much it is scaled to fill it. `wide` is what a wide window has across at least. */
export function fitScreen(width: number, height: number, wide = 1440): { width: number; height: number; scale: number } {
    if (width <= 0 || height <= 0) return { width: 1920, height: 1080, scale: 1 }
    // Wide windows keep 1080 units of height, until they are too narrow for `wide` across.
    // Tall ones keep 720 across, so a phone gets parts a finger can hit.
    const scale = width >= height ? Math.min(height / 1080, width / wide) : width / 720
    return { width: width / scale, height: height / scale, scale }
}

/** Where the tips of one long row go. */
export type TipAlong = "above" | "beside"
/** Or, for a tip beside a window: no higher than this many units under the window's top. */
export type TipPlace = TipAlong | { top: number }

/**
 * Where a tip goes: outside the window the anchor is in, on the nearer side with room, so it does not hide what is
 * beside the anchor. Without a window or that room it goes beside the anchor, right, then left, then above.
 * `where` as a `top` keeps it that far under the window's top, so it does not hide what is higher up beside the window.
 * As a word it is for a window that is one long row. "above" goes over it, or under it when there is no room, centered on
 * the anchor. "beside" goes to one place for every anchor, off the row's end and level with its foot, left first,
 * and above when there is no room at either end.
 */
export function placeTip(anchor: Box, tip: { width: number; height: number }, screen: { width: number; height: number }, window?: Box | null, where?: TipPlace, gap = 12, edge = 8): { x: number; y: number } {
    const within = (v: number, room: number) => Math.max(edge, Math.min(v, room - edge))
    const centered = within(anchor.x + anchor.width / 2 - tip.width / 2, screen.width - tip.width)
    const over = (box: Box) => {
        const y = box.y - gap - tip.height
        return { x: centered, y: y >= edge ? y : within(box.y + box.height + gap, screen.height - tip.height) }
    }
    if (window && typeof where === "string") {
        const ends = [window.x - gap - tip.width, window.x + window.width + gap]
        const x = where === "beside" ? ends.find((at) => at >= edge && at + tip.width <= screen.width - edge) : undefined
        return x === undefined ? over(window) : { x, y: within(window.y + window.height - tip.height, screen.height - tip.height) }
    }
    if (window) {
        const y = within(Math.max(anchor.y, window.y + (typeof where === "object" ? where.top : 0)), screen.height - tip.height)
        const middle = anchor.x + anchor.width / 2
        const sides = [window.x + window.width + gap, window.x - gap - tip.width]
        if (middle - window.x < window.x + window.width - middle) sides.reverse()
        const x = sides.find((at) => at >= edge && at + tip.width <= screen.width - edge)
        if (x !== undefined) return { x, y }
    }
    const right = anchor.x + anchor.width + gap
    const left = anchor.x - gap - tip.width
    const fitsRight = right + tip.width <= screen.width - edge
    const fitsLeft = left >= edge
    if (fitsRight || fitsLeft) return { x: fitsRight ? right : left, y: within(anchor.y, screen.height - tip.height) }
    return over(anchor)
}

/** The box a point is in, the last one winning where they overlap. */
export function hitTest<K>(boxes: Iterable<readonly [K, Box]>, x: number, y: number): K | null {
    let hit: K | null = null
    for (const [key, box] of boxes) {
        if (x >= box.x && x < box.x + box.width && y >= box.y && y < box.y + box.height) hit = key
    }
    return hit
}
