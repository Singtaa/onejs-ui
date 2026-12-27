import { test } from "node:test"
import assert from "node:assert/strict"
import { goesRound, reachable, stepAside, wentOn, type Way } from "./reach.ts"
import type { Box } from "./place.ts"

/** The place in the list of what a step leads to, with everything in one group. */
const nextAside = (from: Box, boxes: Box[], way: Way) => stepAside(from, boxes.map((one, element) => ({ element, box: one, shared: 0 })), way) ?? -1

const box = (x: number, y: number, width = 100, height = 40) => ({ x, y, width, height })

test("down from a tab at the right goes to the next line, though the controls lie at the left", () => {
    const tab = box(900, 0)
    assert.equal(nextAside(tab, [box(0, 200), box(0, 100), box(150, 105), box(700, 300)], "down"), 2)
})

test("up from the bottom goes to the line just above, and not to the top", () => {
    assert.equal(nextAside(box(0, 500), [box(300, 0), box(300, 400), box(600, 400)], "up"), 1)
})

test("left does not climb into the tabs, and does reach a part a little lower", () => {
    const slot = box(400, 300, 64, 64)
    assert.equal(nextAside(slot, [box(200, 0)], "left"), -1)
    assert.equal(nextAside(slot, [box(200, 0), box(100, 380)], "left"), 1)
})

test("left from a bag's first column does not climb into the tabs above, and neither does right from a button", () => {
    // The boxes of the themes' pages: the tabs, and the bag's own two.
    const tabs = [40, 221, 402, 583, 763, 944].map((x) => box(x, 40, 176, 50))
    const own = [box(552, 172, 142, 50), box(699, 178, 142, 44)]
    for (const y of [250, 323, 396, 469]) assert.equal(nextAside(box(592, y, 64, 64), [...tabs, ...own], "left"), -1)
    assert.equal(nextAside(own[0], tabs, "left"), -1)
    for (const button of [box(388, 204, 65, 30), box(438, 253, 79, 41), box(467, 311, 109, 56)]) assert.equal(nextAside(button, tabs, "right"), -1)
})

test("right from a bag's last slot reaches the slots beside it, half a row lower", () => {
    assert.equal(nextAside(box(884, 469, 64, 64), [box(1400, 332, 94, 94)], "right"), 0)
})

test("right goes to the slider that is nearly level, and not to a nearer column far below", () => {
    // The boxes of the themes' page of controls: a red button, a radio button, the slider.
    const danger = box(314, 222, 118, 48)
    assert.equal(nextAside(danger, [box(970, 727, 28, 28), box(1048, 188, 240, 28)], "right"), 1)
})

test("the last tab leads to the window's close button beside it, and that one back", () => {
    const tab = box(944, 40, 176, 50)
    const close = box(1284, 106, 44, 44)
    const slider = box(1048, 188, 240, 28)
    assert.equal(nextAside(tab, [slider, close], "right"), 1)
    assert.equal(nextAside(close, [box(333, 284, 128, 60), tab], "left"), 1)
})

test("nothing ahead is nothing", () => {
    assert.equal(nextAside(box(0, 500), [box(0, 0), box(300, 480)], "down"), -1)
    assert.equal(nextAside(box(0, 0), [], "right"), -1)
})

test("a step Unity took stands; one round to the other end, or none, does not", () => {
    const from = box(0, 300)
    assert.equal(wentOn(from, box(20, 400), "down"), true)
    assert.equal(wentOn(from, box(20, 0), "down"), false)
    assert.equal(wentOn(from, from, "down"), false)
    assert.equal(wentOn(from, box(0, 200), "up"), true)
    assert.equal(wentOn(from, box(500, 300), "left"), false)
})

test("left from the left of two answers finds nothing and does not go round, and a menu does", () => {
    const [no, yes] = [box(760, 590, 200), box(980, 590, 200)]
    assert.equal(wentOn(no, yes, "left"), false)
    assert.equal(nextAside(no, [no, yes], "left"), -1)
    assert.deepEqual((["up", "down", "left", "right"] as const).map(goesRound), [true, true, false, false])
})

test("a focus the game moved out of the strip is left alone", () => {
    assert.equal(wentOn(box(0, 300), box(600, 0), "down"), true)
})

let handle = 0
const element = (worldBound: object, more: object = {}, children: object[] = []) => ({ __csHandle: ++handle, worldBound, tabIndex: 0, focusable: false, enabledSelf: true, childCount: children.length, ...children, ...more })

test("only what shows, is on and is not in a layer that is left out can be reached", () => {
    const can = { focusable: true }
    const seen = element(box(0, 0), can, [element(box(0, 0), can)])
    const layer = element(box(0, 0, 800, 600), {}, [element(box(10, 10), can)])
    const list = element(box(0, 100, 200, 100), { ClassListContains: (name: string) => name === "unity-scroll-view" }, [element(box(0, 160), can), element(box(0, 320), can)])
    const root = element(box(0, 0, 800, 600), {}, [
        seen, layer, list,
        element(box(0, 0), { enabledSelf: false }, [element(box(0, 0), can)]),
        element(box(0, 0, 0, 0), can), element(box(900, 0), can), element(box(0, 0), { ...can, tabIndex: -1 }),
        // A part may stick out of the one it is in.
        element(box(0, 0, 0, 0), {}, [element(box(300, 300), can)]),
    ])
    assert.deepEqual(reachable(root, null, Object.is, (one) => one === layer).map((one) => one.box), [box(0, 0), box(0, 160), box(300, 300)])
})

test("a tab leads to its own page, though the panel beside it is nearer", () => {
    const can = { focusable: true }
    const tab = element(box(900, 0), can)
    const inPage = element(box(500, 200), can)
    const beside = element(box(0, 50), can)
    const book = element(box(500, 0, 500, 600), {}, [element(box(500, 0, 500, 40), {}, [tab]), element(box(500, 100, 500, 500), {}, [inPage])])
    const root = element(box(0, 0, 1000, 600), {}, [element(box(0, 0, 400, 600), {}, [beside]), book])
    for (const parent of [root, book]) for (let i = 0; i < (parent as any).childCount; i++) (parent as any)[i].parent = parent
    ;(tab as any).parent = (book as any)[0]
    const parts = reachable(root, tab, Object.is, () => false)
    assert.equal(stepAside(box(900, 0), parts, "down"), inPage)
    // Nothing else is in the book on that side, so it goes on to the next group.
    assert.equal(stepAside(box(500, 200), reachable(root, inPage, Object.is, () => false).filter((part) => part.element !== tab), "up"), beside)
})
