import type { Box } from "./place"

export type Way = "up" | "down" | "left" | "right"
export const isWay = (way: string | undefined): way is Way => way === "up" || way === "down" || way === "left" || way === "right"

/** Whether a step may go on at the other end when nothing lies ahead: down a menu and back to its top, but not from the left of two answers to the right one. */
export const goesRound = (way: Way) => way === "up" || way === "down"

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
 * The control to go to when nothing lies straight ahead. Up and down go to the
 * next line of them, whichever it is, and there to the one least far aside.
 * Left and right go to the nearest, where a unit above or below counts for two
 * beside, so that what is nearly level wins over a nearer column far below. They
 * leave out what lies more above or below than beside, and what is further off
 * their line than the larger of the two is high, or a step to the left out of a
 * bag would end up in the tabs. -1 when there is none.
 */
function nextAside(from: Box, boxes: readonly Box[], way: Way): number {
    const a = turned(from, way)
    const level = way === "left" || way === "right"
    const ahead = boxes.flatMap((box, index) => {
        const b = turned(box, way)
        const along = b.near - a.far
        const aside = Math.max(0, b.from - a.to, a.from - b.to)
        const offLine = level && (aside > along || aside > Math.max(a.to - a.from, b.to - b.from))
        return along < -TOUCH || offLine ? [] : [{ index, along, aside, near: b.near, far: b.far }]
    })
    if (ahead.length === 0) return -1
    if (level) return ahead.reduce((best, one) => one.along + 2 * one.aside < best.along + 2 * best.aside ? one : best).index
    const first = ahead.reduce((best, one) => one.near < best.near ? one : best)
    return ahead.filter((one) => one.near < first.far - TOUCH).reduce((best, one) => one.aside < best.aside ? one : best).index
}

const cut = (a: Box, b: Box): Box => {
    const x = Math.max(a.x, b.x)
    const y = Math.max(a.y, b.y)
    return { x, y, width: Math.min(a.x + a.width, b.x + b.width) - x, height: Math.min(a.y + a.height, b.y + b.height) - y }
}

export interface Reachable {
    element: any
    box: Box
    /** How many of the elements round `from`, counted from the root, are round this one too. */
    shared: number
}

/**
 * What can take the focus under `root` and shows on the screen. It asks Unity
 * about every element there, so it is for a step that led nowhere and not for
 * every step. `same` says whether two proxies are one element.
 */
export function reachable(root: any, from: any, same: (a: any, b: any) => boolean, leaveOut: (element: any) => boolean): Reachable[] {
    const found: Reachable[] = []
    const round: any[] = []
    for (let one = from; one && !same(one, root); one = one.parent) round.unshift(one)
    const look = (element: any, seen: Box, shared: number) => {
        if (!element || leaveOut(element) || element.enabledSelf === false) return
        const { x, y, width, height } = element.worldBound
        const box = { x, y, width, height }
        const part = cut(box, seen)
        const shows = part.width > 0 && part.height > 0
        if (element.focusable && element.tabIndex >= 0) {
            if (shows) found.push({ element, box, shared })
            return
        }
        // Only a list that scrolls hides what lies outside its box.
        const scrolls = element.ClassListContains?.("unity-scroll-view") === true
        if (scrolls && !shows) return
        const count = element.childCount ?? 0
        for (let i = 0; i < count; i++) {
            const child = element[i]
            look(child, scrolls ? part : seen, round.length > shared && same(child, round[shared]) ? shared + 1 : shared)
        }
    }
    const { x, y, width, height } = root.worldBound
    look(root, { x, y, width, height }, 0)
    return found
}

/** The control to go to from `from`, or null. The nearest in its own group comes first, then in the group round that one: a tab leads to its page, and not to the panel beside it. */
export function stepAside(from: Box, parts: readonly Reachable[], way: Way): any {
    const groups = [...new Set(parts.map((part) => part.shared))].sort((a, b) => b - a)
    for (const group of groups) {
        const near = parts.filter((part) => part.shared >= group)
        const next = nextAside(from, near.map((part) => part.box), way)
        if (next >= 0) return near[next].element
    }
    return null
}
