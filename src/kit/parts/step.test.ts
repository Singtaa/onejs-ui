import { test } from "node:test"
import assert from "node:assert/strict"
import { stepTo } from "./step.ts"

test("steps count from the minimum and stay in range", () => {
    assert.equal(stepTo(0.31, 0, 1, 0.1), 0.3)
    assert.equal(stepTo(7, 5, 20, 5), 5)
    assert.equal(stepTo(99, 0, 10, 1), 10)
    assert.equal(stepTo(-4, 0, 10, 1), 0)
})
