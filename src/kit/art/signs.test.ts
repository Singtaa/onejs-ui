import assert from "node:assert/strict"
import { test } from "node:test"
import { pictureNames, signSize } from "./types.ts"

test("a crisp sign is drawn at the nearest whole multiple of its own size", () => {
    assert.deepEqual([14, 18, 22, 24, 32, 36, 44].map((asked) => signSize(asked, 24, true)), [24, 24, 24, 24, 24, 24, 48])
    assert.equal(signSize(44, 24, false), 44)
})

test("a theme's signs are loaded with its other pictures", () => {
    assert.deepEqual(pictureNames({ pieces: {}, signs: { pictures: { menu: "sign-menu.png" } } }), ["sign-menu.png"])
})
