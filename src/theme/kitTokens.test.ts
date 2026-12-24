import { test } from "node:test"
import assert from "node:assert/strict"
import { withKitTokens } from "./kitTokens.ts"
import { darkTheme } from "./dark.ts"

test("a theme from before the kit gets every kit colour from its own", () => {
    const full = withKitTokens(darkTheme)
    assert.equal(full.selected, darkTheme.primary)
    assert.equal(full.inset, darkTheme.bg)
    assert.equal(full.onTab, darkTheme.fg)
    assert.equal(full.gain, darkTheme.success)
    assert.ok(full.scrim)
    assert.equal(full.fg, darkTheme.fg)
})

test("a theme's own kit colour wins, and onTab follows onButton", () => {
    const full = withKitTokens({ ...darkTheme, selected: "#123456", onButton: "#654321" })
    assert.equal(full.selected, "#123456")
    assert.equal(full.onTab, "#654321")
})
