import { test } from "node:test"
import assert from "node:assert/strict"
import { fitScreen, hitTest, placeTip } from "./place.ts"

const screen = { width: 1920, height: 1080 }
const tip = { width: 300, height: 200 }

test("a 1080p window is one to one, a 4K one is twice", () => {
    assert.deepEqual(fitScreen(1920, 1080), { width: 1920, height: 1080, scale: 1 })
    assert.deepEqual(fitScreen(3840, 2160), { width: 1920, height: 1080, scale: 2 })
})

test("a phone held upright gets 720 units across", () => {
    const phone = fitScreen(360, 800)
    assert.equal(phone.width, 720)
    assert.equal(phone.height, 1600)
})

test("a nearly square window keeps room across", () => {
    assert.equal(fitScreen(1000, 900).width, 1440)
    assert.equal(fitScreen(1280, 960, 1750).width, 1750)
    assert.equal(fitScreen(360, 800, 1750).width, 720)
})

test("a tip goes right, then left, then above", () => {
    assert.equal(placeTip({ x: 100, y: 100, width: 64, height: 64 }, tip, screen).x, 176)
    assert.equal(placeTip({ x: 1800, y: 100, width: 64, height: 64 }, tip, screen).x, 1488)
    const narrow = placeTip({ x: 150, y: 500, width: 64, height: 64 }, tip, { width: 400, height: 900 })
    assert.deepEqual(narrow, { x: 32, y: 288 })
})

test("a tip in a window goes outside it, on the nearer side with room", () => {
    const window = { x: 600, y: 100, width: 500, height: 800 }
    assert.deepEqual(placeTip({ x: 1000, y: 300, width: 64, height: 64 }, tip, screen, window), { x: 1112, y: 300 })
    assert.equal(placeTip({ x: 620, y: 300, width: 64, height: 64 }, tip, screen, window).x, 288)
    assert.equal(placeTip({ x: 20, y: 300, width: 64, height: 64 }, tip, screen, { ...window, x: 0 }).x, 512)
    // No room on either side: beside the anchor, as without a window
    assert.equal(placeTip({ x: 100, y: 300, width: 64, height: 64 }, tip, screen, { x: 0, y: 0, width: 1920, height: 1080 }).x, 176)
})

test("a window can keep its tips below a line, and they stay on the screen", () => {
    const window = { x: 1000, y: 100, width: 400, height: 800 }
    const at = (y: number, top: number) => placeTip({ x: 1010, y, width: 64, height: 64 }, tip, screen, window, { top })
    assert.deepEqual(at(150, 300), { x: 688, y: 400 })
    assert.deepEqual(at(500, 300), { x: 688, y: 500 })
    assert.equal(at(150, 5000).y, screen.height - tip.height - 8)
})

test("a tip on a bar clears the whole bar", () => {
    const bar = { x: 600, y: 940, width: 700, height: 90 }
    assert.deepEqual(placeTip({ x: 900, y: 953, width: 64, height: 64 }, tip, screen, bar, "above"), { x: 782, y: 728 })
    // At the top of the screen it goes under it, and at the side it stays on the screen
    assert.deepEqual(placeTip({ x: 20, y: 33, width: 64, height: 64 }, tip, screen, { ...bar, x: 0, y: 20 }, "above"), { x: 8, y: 122 })
})

test("tips beside a bar all stand in one place, level with its foot", () => {
    const bar = { x: 600, y: 940, width: 700, height: 90 }
    for (const x of [610, 900, 1230]) assert.deepEqual(placeTip({ x, y: 953, width: 64, height: 64 }, tip, screen, bar, "beside"), { x: 288, y: 830 })
    // No room on the left: the right end. No room at either: over the bar
    assert.deepEqual(placeTip({ x: 30, y: 953, width: 64, height: 64 }, tip, screen, { ...bar, x: 20 }, "beside"), { x: 732, y: 830 })
    assert.deepEqual(placeTip({ x: 900, y: 953, width: 64, height: 64 }, tip, screen, { ...bar, x: 20, width: 1880 }, "beside"), { x: 782, y: 728 })
})

test("a tip never leaves the screen", () => {
    assert.equal(placeTip({ x: 100, y: 1040, width: 64, height: 64 }, tip, screen).y, 872)
})

test("a point hits the box it is in", () => {
    const boxes = [["a", { x: 0, y: 0, width: 10, height: 10 }], ["b", { x: 10, y: 0, width: 10, height: 10 }]] as const
    assert.equal(hitTest(boxes, 10, 5), "b")
    assert.equal(hitTest(boxes, 30, 5), null)
})
