import { test } from "node:test"
import assert from "node:assert/strict"
import { sortRows } from "./sort.ts"

const rows = [{ id: "a", n: 9 }, { id: "b", n: 10 }, { id: "c", n: 9 }]

test("numbers sort by size, and equal rows keep their order both ways", () => {
    assert.deepEqual(sortRows(rows, { key: "n", down: false }).map((r) => r.id), ["a", "c", "b"])
    assert.deepEqual(sortRows(rows, { key: "n", down: true }).map((r) => r.id), ["b", "a", "c"])
})

test("no sort leaves the rows alone", () => assert.equal(sortRows(rows, null), rows))
