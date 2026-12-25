import type { Box } from "./place"

export type Way = "up" | "down" | "left" | "right"
export const isWay = (way: string | undefined): way is Way => way === "up" || way === "down" || way === "left" || way === "right"

/** A box as distances along the way, and across it. */
function turned({ x, y, width, height }: Box, way: Way) {
    if (way === "down") return { near: y, far: y + height, from: x, to: x + width }
    if (way === "up") return { near: -y - height, far: -y, from: x, to: x + width }
    if (way === "right") return { near: x, far: x + width, from: y, to: y + height }
    return { near: -x - width, far: -x, from: y, to: y + height }
}

/** Boxes that touch are next to each other, not over each other. */
const TOUCH = 1

/**
 * True when Unity took a step the player asked for. It looks along a strip as
 * wide as the control. When that is empty it goes round to the strip's other
 * end, or stays. A focus that is out of the strip was moved by the game.
 */
export function wentOn(from: Box, to: Box, way: Way): boolean {
    const a = turned(from, way)
    const b = turned(to, way)
    const inStrip = b.from < a.to + TOUCH && b.to > a.from - TOUCH
    return !inStrip || b.near > a.near + 0.01
}

/**
 * The control to go to when nothing lies straight ahead: of the next line of
 * them in that direction, the one least far aside. Up and down reach any line.
 * Left and right only go to what lies more beside than above or below, or a
 * step to the left would end up in the tabs. -1 when there is none.
 */
export function nextAside(from: Box, boxes: readonly Box[], way: Way): number {
    const a = turned(from, way)
    const level = way === "left" || way === "right"
    const ahead = boxes.flatMap((box, index) => {
        const b = turned(box, way)
        const along = b.near - a.far
        const aside = Math.max(0, b.from - a.to, a.from - b.to)
        return along < -TOUCH || level && aside > along ? [] : [{ index, aside, near: b.near, far: b.far }]
    })
    if (ahead.length === 0) return -1
    const first = ahead.reduce((best, one) => one.near < best.near ? one : best)
    return ahead.filter((one) => one.near < first.far - TOUCH).reduce((best, one) => one.aside < best.aside ? one : best).index
}

const cut = (a: Box, b: Box): Box => {
    const x = Math.max(a.x, b.x)
    const y = Math.max(a.y, b.y)
    return { x, y, width: Math.min(a.x + a.width, b.x + b.width) - x, height: Math.min(a.y + a.height, b.y + b.height) - y }
}

/**
 * What can take the focus under `root` and shows on the screen. It asks Unity
 * about every element there, so it is for a step that led nowhere and not for
 * every step.
 */
export function reachable(root: any, leaveOut: (element: any) => boolean): { element: any; box: Box }[] {
    const found: { element: any; box: Box }[] = []
    const look = (element: any, seen: Box) => {
        if (!element || leaveOut(element) || element.enabledSelf === false) return
        const { x, y, width, height } = element.worldBound
        const box = { x, y, width, height }
        const part = cut(box, seen)
        const shows = part.width > 0 && part.height > 0
        if (element.focusable && element.tabIndex >= 0) {
            if (shows) found.push({ element, box })
            return
        }
        // Only a list that scrolls hides what lies outside its box.
        const scrolls = element.ClassListContains?.("unity-scroll-view") === true
        if (scrolls && !shows) return
        const count = element.childCount ?? 0
        for (let i = 0; i < count; i++) look(element[i], scrolls ? part : seen)
    }
    const { x, y, width, height } = root.worldBound
    look(root, { x, y, width, height })
    return found
}
