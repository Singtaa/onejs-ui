#!/usr/bin/env node
/**
 * Bundles the game kit for an OJPlay cart: one kit.js and its kit.d.ts.
 *
 *   node scripts/cart-kit.mjs <cart folder>
 *
 * A cart can import only its own files and the four modules its container
 * provides, and that container's onejs-ui may be older than the kit. So the
 * kit goes in as a file, and what needs the panel's root (focus, dismissal,
 * applyTheme) still comes from the container, since a cart cannot reach it.
 */
import { mkdirSync, readFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { build } from "esbuild"
import { rollup } from "rollup"
import { dts } from "rollup-plugin-dts"
import { ussModulesPlugin } from "onejs-unity/esbuild"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const out = process.argv[2]
if (!out) {
    console.error("usage: node scripts/cart-kit.mjs <cart folder>")
    process.exit(2)
}

const FROM_CONTAINER = /[\\/]foundation[\\/](focus|overlay|menu)$/

// A cart's theme lasts as long as its page, so there is nothing to remove.
const APPLY_THEME = `export { applyTheme } from "onejs-ui"\nexport const removeTheme = () => {}`

const cartImports = {
    name: "cart-imports",
    setup({ onLoad, onResolve }) {
        onResolve({ filter: /^onejs-react$/ }, () => ({ path: "oj", external: true }))
        onResolve({ filter: /^(onejs-ui|react|react\/jsx-runtime)$/ }, ({ path }) => ({ path, external: true }))
        onLoad({ filter: /[\\/]applyTheme\.ts$/ }, () => ({ contents: APPLY_THEME, loader: "js" }))
        onResolve({ filter: /^\./ }, ({ path, resolveDir }) =>
            FROM_CONTAINER.test(resolve(resolveDir, path)) || /foundation\/focus\/focusVisible$/.test(path)
                ? { path: "onejs-ui", external: true }
                : undefined)
    },
}

mkdirSync(out, { recursive: true })
const version = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version
await build({
    absWorkingDir: root,
    entryPoints: ["src/kit/cart.ts"],
    outfile: resolve(out, "kit.js"),
    bundle: true,
    format: "esm",
    target: "es2022",
    jsx: "automatic",
    charset: "utf8",
    banner: { js: `// The OneJS game kit, from onejs-ui ${version}. Made by its scripts/cart-kit.mjs: change it there.` },
    plugins: [cartImports, ussModulesPlugin()],
    logLevel: "warning",
})

const types = await rollup({
    input: join(root, "src/kit/cart.ts"),
    external: (id) => /^(onejs-react|onejs-elements|react)/.test(id),
    plugins: [{ name: "uss", resolveId: (id) => id.endsWith(".uss") ? { id: "uss", external: true } : null }, dts({ tsconfig: join(root, "tsconfig.json") })],
})
await types.write({ file: resolve(out, "kit.d.ts"), format: "es", paths: { "onejs-react": "oj" } })
console.log(`kit.js and kit.d.ts are in ${out}`)
