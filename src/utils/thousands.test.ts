import assert from "node:assert/strict"
import { test } from "node:test"
import { thousands } from "./thousands.ts"

test("a number reads as it does in a browser", () => {
    for (const n of [0, 7, 999, 1000, 1250, 99999, 1234567, -4, -100, -1250, 0.5, 1250.25, 1234.56789]) assert.equal(thousands(n), n.toLocaleString("en-US"))
})
