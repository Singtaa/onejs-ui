import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

// A part's pictures are layers, and rules alone say which one shows. Two at once
// blur, and none leaves a hole: a switch once vanished while it was held.
const sheet = readFileSync(new URL("./Art.module.uss", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
const rules = [...sheet.matchAll(/([^{}]+)\{([^}]*)\}/g)].flatMap(([, selectors, body], order) => {
    const shows = /visibility:\s*(\w+)/.exec(body)?.[1]
    return shows === undefined ? [] : selectors.split(",").map((selector) => ({ steps: selector.trim().split(/\s*>\s*/), shows, order }))
})

const fits = (step: string, classes: readonly string[]) => (step.match(/[.:][\w-]+/g) ?? []).every((name) => classes.includes(name.slice(1)))
/** What the sheet says of the last element of `path`, each element given as its classes. */
function shown(path: readonly (readonly string[])[]): boolean {
    let best = { weight: -1, order: -1, shows: "visible" }
    for (const { steps, shows, order } of rules) {
        if (steps.length > path.length || steps.some((step) => /\s/.test(step))) continue
        if (!steps.every((step, i) => fits(step, path[path.length - steps.length + i]))) continue
        const weight = steps.join("").match(/[.:]/g)!.length
        if (weight > best.weight || weight === best.weight && order > best.order) best = { weight, order, shows }
    }
    return best.shows === "visible"
}

for (const inner of [false, true]) for (const over of [false, true]) for (const down of [false, true]) {
    test(`${inner ? "a slider's thumb" : "a part"} with${over ? "" : "out"} a hovered and with${down ? "" : "out"} a held picture always shows one`, () => {
        // As Art.tsx gives them.
        const layers: [string, string[]][] = [["rest", [...(over ? ["hidesOver"] : []), ...(down ? ["hidesDown"] : [])]]]
        if (over) layers.push(["over", ["over", ...(down ? ["hidesDown"] : [])]])
        if (down) layers.push(["down", ["down"]])
        for (const hovered of [false, true]) for (const held of [false, true]) {
            const host = ["host", ...(hovered ? ["hover"] : []), ...(held ? ["pressed"] : [])]
            const seen = layers.filter(([, classes]) => shown([host, ...(inner ? [["inner"]] : []), classes])).map(([name]) => name)
            const due = held && down ? "down" : hovered && over ? "over" : "rest"
            assert.deepEqual(seen, [due], `hovered: ${hovered}, held: ${held}`)
        }
    })
}
