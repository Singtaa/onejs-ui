/** A stepped bar's blocks: as many whole ones as fit, stretched to end flush, lit up to `part`. */
export function blocksOf(width: number, part: number, step: number, gap: number): { x: number; width: number; lit: boolean }[] {
    const count = Math.floor((width + gap) / (step + gap))
    if (count <= 0) return []
    const each = (width + gap) / count
    // Anything above empty shows one block, and only a full bar shows the last.
    const lit = part <= 0 ? 0 : part >= 1 ? count : Math.min(count - 1, Math.max(1, Math.round(part * count)))
    return Array.from({ length: count }, (_, i) => ({ x: i * each, width: each - gap, lit: i < lit }))
}

/** Seconds left as a player reads them: `0.4`, `7`, `2m`. */
export function shortTime(ms: number): string {
    const seconds = ms / 1000
    if (seconds < 1) return Math.max(0.1, seconds).toFixed(1)
    if (seconds < 100) return String(Math.ceil(seconds))
    return `${Math.ceil(seconds / 60)}m`
}
