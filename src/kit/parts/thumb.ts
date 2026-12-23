/** Where a scrollbar's thumb lies, and how long it is. Null when everything fits. */
export function thumbOf(offset: number, view: number, content: number, shortest = 32): { at: number; length: number } | null {
    if (view <= 0 || content <= view + 0.5) return null
    const length = Math.max(Math.min(shortest, view), view * view / content)
    const part = Math.min(1, Math.max(0, offset / (content - view)))
    return { at: part * (view - length), length }
}
