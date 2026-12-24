import { test } from "node:test"
import assert from "node:assert/strict"
import { ICONS } from "./paths.ts"
import { arcOf, tracePath, type PathSink } from "./draw.ts"

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`)

test("a half circle, clockwise on screen, bulges the way SVG draws it", () => {
    const arc = arcOf(0, 0, 5, false, true, 10, 0)
    near(arc.cx, 5); near(arc.cy, 0); near(arc.from, Math.PI); near(arc.to, Math.PI * 2)
})

test("a quarter arc has its center on the right side", () => {
    const right = arcOf(10, 0, 10, false, true, 20, 10)
    near(right.cx, 10); near(right.cy, 10)
    const left = arcOf(10, 0, 10, false, false, 20, 10)
    near(left.cx, 20); near(left.cy, 0)
})

test("every icon traces, and stays on its 24 by 24 grid", () => {
    for (const [name, shape] of Object.entries(ICONS) as [string, { line?: string; fill?: string }][]) {
        let points = 0
        const on = (...n: number[]) => { points++; for (const v of n) assert.ok(v >= 0 && v <= 24, `${name} leaves the grid at ${v}`) }
        const sink: PathSink = {
            moveTo: on, lineTo: on, closePath: () => {}, arc: (cx, cy) => on(cx, cy),
            bezierCurveTo: (a, b, c, d, x, y) => on(a, b, c, d, x, y), quadraticCurveTo: (a, b, x, y) => on(a, b, x, y),
        }
        for (const data of [shape.line, shape.fill]) if (data) tracePath(sink, data, 1)
        assert.ok(points > 1, `${name} draws nothing`)
    }
})
