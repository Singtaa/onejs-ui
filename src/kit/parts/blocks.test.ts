import { test } from "node:test"
import assert from "node:assert/strict"
import { blocksOf, shortTime } from "./blocks.ts"

const lit = (part: number) => blocksOf(100, part, 8, 2).filter((b) => b.lit).length

test("blocks fill the width and end flush", () => {
    const blocks = blocksOf(103, 1, 8, 2)
    const last = blocks[blocks.length - 1]
    assert.equal(blocks.length, 10)
    assert.ok(Math.abs(last.x + last.width - 103) < 1e-9)
})

test("a bar with a little left never looks empty, and one with a little missing never looks full", () => {
    assert.equal(lit(0), 0)
    assert.equal(lit(0.001), 1)
    assert.equal(lit(0.999), 9)
    assert.equal(lit(1), 10)
})

test("a bar too narrow for a block has none", () => assert.deepEqual(blocksOf(4, 1, 8, 2), []))

test("time is short", () => {
    assert.equal(shortTime(420), "0.4")
    assert.equal(shortTime(6400), "7")
    assert.equal(shortTime(120000), "2m")
    assert.equal(shortTime(0), "0.1")
})
