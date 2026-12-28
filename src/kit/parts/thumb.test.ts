import { test } from "node:test"
import assert from "node:assert/strict"
import { scrolledBy, scrollToShow, thumbOf } from "./thumb.ts"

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

test("a part in view is left where it is", () => assert.equal(scrollToShow(100, 48, 400, 24), 0))

test("a part past an end comes in with room beyond it", () => {
    assert.equal(scrollToShow(380, 48, 400, 24), 52)
    assert.equal(scrollToShow(-10, 48, 400, 24), -34)
})

test("a part as tall as the view, or taller, shows its top", () => {
    assert.equal(scrollToShow(30, 400, 400, 24), 30)
    assert.equal(scrollToShow(30, 600, 400, 24), 30)
})

test("a list that fits stays at its top when the focus lands near its edge", () => {
    const by = scrollToShow(8, 72, 757, 24)
    assert.equal(by, -16)
    assert.equal(scrolledBy(0, by, 757, 255), 0)
})

test("a scroll stops at both ends", () => {
    assert.equal(scrolledBy(10, -34, 400, 1000), 0)
    assert.equal(scrolledBy(580, 52, 400, 1000), 600)
    assert.equal(scrolledBy(100, 52, 400, 1000), 152)
})

test("a part with no place yet moves nothing", () => {
    assert.equal(scrolledBy(0, scrollToShow(NaN, NaN, 757, 24), 757, 255), 0)
    assert.equal(scrolledBy(120, NaN, 400, 1000), 120)
    assert.equal(scrolledBy(120, 10, NaN, 1000), 120)
})
