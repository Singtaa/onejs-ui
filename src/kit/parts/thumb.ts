/** Where a scrollbar's thumb lies, and how long it is. Null when everything fits. */
export function thumbOf(offset: number, view: number, content: number, shortest = 32): { at: number; length: number } | null {
    if (view <= 0 || content <= view + 0.5) return null
    const length = Math.max(Math.min(shortest, view), view * view / content)
    const part = Math.min(1, Math.max(0, offset / (content - view)))
    return { at: part * (view - length), length }
}

/**
 * How far to scroll so that a part lies in view, with `room` beyond it. All in
 * one unit, `top` counted from the view's top. A part taller than the view
 * shows its top.
 */
export function scrollToShow(top: number, height: number, view: number, room: number): number {
    const spare = Math.max(0, Math.min(room, (view - height) / 2))
    if (top < spare || height > view) return top - spare
    return Math.max(0, top + height + spare - view)
}

/**
 * Where a scroll ends up after moving `by`: never past either end, and at the
 * top when everything fits. Unity's scroller cannot be trusted with that. Its
 * end is negative while everything fits, so it takes values below zero, and it
 * turns one that is not a number, such as the place of a part with no layout
 * yet, into the lowest it allows: the list falls to the foot of its page.
 */
export function scrolledBy(offset: number, by: number, view: number, content: number): number {
    const to = Math.min(Math.max(0, content - view), Math.max(0, offset + by))
    return Number.isFinite(to) ? to : offset
}
