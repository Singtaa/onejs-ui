import { test } from "node:test"
import assert from "node:assert/strict"
import { oncePerPress } from "./oncePerPress.ts"

test("the second event of one press answers nothing, and the next press answers again", () => {
    const frames: (() => void)[] = []
    globalThis.requestAnimationFrame = ((run: () => void) => frames.push(run)) as typeof requestAnimationFrame
    assert.equal(oncePerPress(), true)
    assert.equal(oncePerPress(), false)
    frames.splice(0).forEach((run) => run())
    assert.equal(oncePerPress(), true)
})
