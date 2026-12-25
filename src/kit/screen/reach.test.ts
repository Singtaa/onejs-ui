import { test } from "node:test"
import assert from "node:assert/strict"
import { nextAside, reachable, wentOn } from "./reach.ts"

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
    assert.deepEqual(reachable(root, (one) => one === layer).map((one) => one.box), [box(0, 0), box(0, 160), box(300, 300)])
})
