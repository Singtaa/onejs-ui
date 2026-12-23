/** What a path is drawn onto: the part of onejs-react's Painter an icon needs. */
export interface PathSink {
    moveTo(x: number, y: number): unknown
    lineTo(x: number, y: number): unknown
    bezierCurveTo(c1x: number, c1y: number, c2x: number, c2y: number, x: number, y: number): unknown
    quadraticCurveTo(cx: number, cy: number, x: number, y: number): unknown
    arc(cx: number, cy: number, radius: number, start: number, end: number, direction?: number): unknown
    closePath(): unknown
}

const COUNTS: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4, A: 7, Z: 0 }

/** Traces absolute SVG path data (M L H V C Q A Z, circular arcs only), scaled by `size`. */
export function tracePath(sink: PathSink, data: string, size: number): void {
    const tokens = data.match(/[MLHVCQAZ]|-?\d*\.?\d+/g) ?? []
    let x = 0, y = 0, startX = 0, startY = 0, i = 0
    while (i < tokens.length) {
        const command = tokens[i++]
        const count = COUNTS[command]
        if (count === undefined) throw new Error(`icon path: expected a command, found ${command}`)
        const n = tokens.slice(i, i + count).map(Number)
        i += count
        if (command === "M") { [x, y] = n; startX = x; startY = y; sink.moveTo(x * size, y * size) }
        else if (command === "L") { [x, y] = n; sink.lineTo(x * size, y * size) }
        else if (command === "H") { x = n[0]; sink.lineTo(x * size, y * size) }
        else if (command === "V") { y = n[0]; sink.lineTo(x * size, y * size) }
        else if (command === "C") { sink.bezierCurveTo(n[0] * size, n[1] * size, n[2] * size, n[3] * size, n[4] * size, n[5] * size); x = n[4]; y = n[5] }
        else if (command === "Q") { sink.quadraticCurveTo(n[0] * size, n[1] * size, n[2] * size, n[3] * size); x = n[2]; y = n[3] }
        else if (command === "A") {
            const turn = arcOf(x, y, n[0], n[3] === 1, n[4] === 1, n[5], n[6])
            sink.arc(turn.cx * size, turn.cy * size, turn.r * size, turn.from, turn.to, n[4] === 1 ? 0 : 1)
            x = n[5]; y = n[6]
        } else { sink.closePath(); x = startX; y = startY }
    }
}

/** An SVG circular arc as a centre and two angles. */
export function arcOf(x1: number, y1: number, radius: number, large: boolean, clockwise: boolean, x2: number, y2: number) {
    const dx = (x2 - x1) / 2, dy = (y2 - y1) / 2
    const half = Math.hypot(dx, dy)
    const r = Math.max(radius, half)
    const rise = Math.sqrt(Math.max(0, r * r - half * half)) / (half || 1)
    const side = large === clockwise ? -1 : 1
    const cx = x1 + dx + side * -dy * rise, cy = y1 + dy + side * dx * rise
    const from = Math.atan2(y1 - cy, x1 - cx)
    let to = Math.atan2(y2 - cy, x2 - cx)
    if (clockwise && to <= from) to += Math.PI * 2
    if (!clockwise && to >= from) to -= Math.PI * 2
    return { cx, cy, r, from, to }
}
