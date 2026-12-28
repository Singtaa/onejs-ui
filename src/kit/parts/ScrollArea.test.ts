import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { runInNewContext } from "node:vm"
import * as jsx from "react/jsx-runtime"
import ts from "typescript"
import { isWithin } from "../../foundation/focus/focusUtils.ts"
import * as thumb from "./thumb.ts"

// Node strips types in tests but cannot read JSX.
const source = readFileSync(new URL("./ScrollArea.tsx", import.meta.url), "utf8")
const { outputText } = ts.transpileModule(source, {
    fileName: "ScrollArea.tsx",
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
})

function focusBuy(content: number) {
    const writes: number[] = []
    const scroller = {
        get value() { return writes.at(-1) ?? 0 },
        set value(to: number) { writes.push(to) },
    }
    const view = { worldBound: { y: 100, height: 400 }, verticalScroller: scroller }
    const buy = { parent: view, worldBound: { y: NaN, height: NaN } }
    const frames = new Map<number, (time: number) => void>()
    let id = 0
    let time = 0
    function frame() {
        const next = [...frames.values()]
        frames.clear()
        time += 16
        for (const run of next) run(time)
    }

    // The list is measured already. Leave the thumb's own frame loop out.
    const imports: Record<string, unknown> = {
        "react/jsx-runtime": jsx,
        "react": {
            useRef: (current: unknown) => ({ current }),
            useState: () => [{ view: view.worldBound.height, content }],
            useEffect: () => {},
        },
        "onejs-react": { View: "View", ScrollView: "ScrollView" },
        "../../foundation/focus": { getFocusedElement: () => buy, isWithin, useFocusVisible: () => ({ modality: "keyboard" }) },
        "../art": { Art: "Art", useArt: () => ({ metrics: { scroll: 10 } }) },
        "../drag": { usePointerDrag: () => ({}) },
        "../screen": { useScreen: () => ({ scale: 1 }) },
        "./thumb": thumb,
    }
    const parts: Record<string, (props: object) => any> = {}
    runInNewContext(outputText, {
        exports: parts,
        require: (name: string) => imports[name],
        requestAnimationFrame(run: (time: number) => void) {
            frames.set(++id, run)
            return id
        },
        cancelAnimationFrame: (key: number) => frames.delete(key),
    })
    const scroll = parts.ScrollArea({}).props.children[0].props
    scroll.ref.current = view
    scroll.onFocusIn()
    assert.deepEqual(writes, [])
    frame()
    frame()
    assert.deepEqual(writes, [])
    return { buy, frame, frames, scroller, writes }
}

test("ScrollArea waits for the new Buy button to have a place before scrolling to it", () => {
    const list = focusBuy(1000)
    list.buy.worldBound = { y: 540, height: 48 }
    list.frame()
    // The button ends 88 below the view. Leave 24 more for the next row.
    assert.deepEqual(list.writes, [112])
    assert.equal(list.frames.size, 0)

    const short = focusBuy(396)
    assert.equal(short.frames.size, 1)
    short.buy.worldBound = { y: 448, height: 48 }
    short.frame()
    assert.equal(short.scroller.value, 0)
    assert.deepEqual(short.writes, [])
    assert.equal(short.frames.size, 0)

    const missing = focusBuy(1000)
    // Four of the five retries are left after two frames.
    let retries = 4
    while (retries-- > 0) {
        assert.equal(missing.frames.size, 1)
        missing.frame()
    }
    assert.equal(missing.frames.size, 0)
    assert.deepEqual(missing.writes, [])
})
