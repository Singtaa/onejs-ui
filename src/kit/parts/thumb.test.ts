import { test } from "node:test"
import assert from "node:assert/strict"
import { thumbOf } from "./thumb.ts"

test("no thumb when everything fits", () => assert.equal(thumbOf(0, 300, 300), null))

test("the thumb reaches both ends exactly", () => {
    assert.deepEqual(thumbOf(0, 300, 600), { at: 0, length: 150 })
    assert.deepEqual(thumbOf(300, 300, 600), { at: 150, length: 150 })
    assert.deepEqual(thumbOf(9999, 300, 600), { at: 150, length: 150 })
})

test("a very long list still has a thumb to hold", () => {
    const thumb = thumbOf(99700, 300, 100000)!
    assert.equal(thumb.length, 32)
    assert.equal(thumb.at, 268)
})
