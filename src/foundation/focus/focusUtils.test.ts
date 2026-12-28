import assert from "node:assert/strict"
import { test } from "node:test"
import { findFirstFocusable, focusFirstIn } from "./focusUtils.ts"

const part = (own: object, ...children: any[]) => ({ childCount: children.length, ...children, ...own })

test("the first part that can take the focus is found in the page's order", () => {
    const first = part({ focusable: true }), second = part({ focusable: true })
    assert.equal(findFirstFocusable(part({}, part({}, first), second)), first)
})

test("a disabled part is passed over, since it cannot hold the focus", () => {
    const sold = part({ focusable: true, enabledInHierarchy: false }), next = part({ focusable: true, enabledInHierarchy: true })
    assert.equal(findFirstFocusable(part({}, sold, next)), next)
    assert.equal(focusFirstIn(part({}, sold)), false)
})
