import { test } from "node:test"
import assert from "node:assert/strict"
import { eased, entranceAt } from "./motion.ts"

test("every ease starts at 0 and ends at 1", () => {
    for (const ease of ["out", "back", "steps"] as const) {
        assert.equal(eased(ease, 0), 0)
        assert.equal(eased(ease, 1), 1)
    }
})

test("back passes its end on the way, out never does", () => {
    const along = Array.from({ length: 50 }, (_, i) => i / 49)
    assert.ok(Math.max(...along.map((t) => eased("back", t))) > 1.05)
    assert.ok(Math.max(...along.map((t) => eased("out", t))) <= 1)
})

test("an entrance ends exactly in place", () => {
    assert.deepEqual(entranceAt({ ms: 1, ease: "back", scale: 0.5, x: 9, y: -9, rotate: 4 }, 1), { opacity: 1, scale: 1, x: 0, y: 0, rotate: 0 })
})
