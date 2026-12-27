// Writes docs/api: every part, hook and type of onejs-ui with its props, read from the source, so that nobody has to read
// the source to use it. `node scripts/api.mjs` writes the pages, and with `--check` it fails when one is out of date.
// Each page stays under what an agent's tools show in one piece (30,000 characters).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join, relative, sep } from "node:path"
import { fileURLToPath } from "node:url"
import ts from "typescript"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const src = join(root, "src"), out = join(root, "docs", "api"), MOST = 30000
const config = ts.parseJsonConfigFileContent(ts.readConfigFile(join(root, "tsconfig.json"), ts.sys.readFile).config, ts.sys, root)
const program = ts.createProgram([join(src, "index.ts"), join(src, "uss-modules.d.ts"), join(src, "onejs-env.d.ts")].filter(existsSync), { ...config.options, noEmit: true })
const checker = program.getTypeChecker()

const ours = (d) => d.getSourceFile().fileName.startsWith(src)
const line = (s) => s.replace(/\s+/g, " ").trim()
/** What the source says about it. */
const said = (symbol) => line(ts.displayPartsToString(symbol.getDocumentationComment(checker)))
const text = (node) => line(node.getText().replace(/\/\*\*[\s\S]*?\*\/|\/\/.*$/gm, ""))
const real = (symbol) => (symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol)

/** The default of each prop, as the function takes it apart. */
function defaults(fn) {
    const name = fn?.parameters[0]?.name, found = new Map()
    if (name && ts.isObjectBindingPattern(name)) for (const e of name.elements) if (e.initializer) found.set((e.propertyName ?? e.name).getText(), line(e.initializer.getText()))
    return found
}

/** One line for each member written in this package, and the names of what it takes from elsewhere. */
function members(type, node, given = new Map()) {
    const lines = []
    for (const p of type.getProperties()) {
        const d = p.declarations?.[0]
        if (!d || !ours(d) || !(ts.isPropertySignature(d) || ts.isMethodSignature(d))) continue
        const optional = p.flags & ts.SymbolFlags.Optional ? "?" : ""
        const kind = ts.isPropertySignature(d) ? text(d.type) : text(d).slice(p.name.length)
        const about = said(p), note = [about, given.has(p.name) && !/default/i.test(about) ? `Default ${given.get(p.name)}.` : ""].filter(Boolean).join(" ")
        lines.push(`    ${p.name}${optional}: ${kind}${note ? `  // ${note}` : ""}`)
    }
    const also = new Set()
    const visit = (n) => {
        if (ts.isInterfaceDeclaration(n)) for (const h of n.heritageClauses ?? []) for (const t of h.types) take(t, t.expression)
        else if (ts.isIntersectionTypeNode(n)) n.types.forEach(visit)
        else if (ts.isTypeReferenceNode(n)) take(n, n.typeName)
    }
    const take = (n, name) => {
        const s = checker.getSymbolAtLocation(name), d = s && real(s).declarations?.[0]
        if (d && ours(d) && (ts.isInterfaceDeclaration(d) || ts.isTypeAliasDeclaration(d))) visit(ts.isInterfaceDeclaration(d) ? d : d.type)
        else also.add(line(n.getText()))
    }
    if (node) visit(node)
    return { lines, also: [...also] }
}

const functionOf = (d) => {
    if (ts.isFunctionDeclaration(d)) return d
    let e = ts.isVariableDeclaration(d) ? d.initializer : undefined
    while (e && (ts.isCallExpression(e) || ts.isParenthesizedExpression(e) || ts.isAsExpression(e))) e = ts.isCallExpression(e) ? e.arguments[0] : e.expression
    return e && (ts.isArrowFunction(e) || ts.isFunctionExpression(e)) ? e : undefined
}

function describe(name, symbol) {
    const d = symbol.declarations?.[0]
    if (!d || !ours(d)) return null
    const about = said(symbol), head = about ? `// ${about}\n` : ""
    if (ts.isInterfaceDeclaration(d)) {
        const { lines, also } = members(checker.getDeclaredTypeOfSymbol(symbol), d)
        return { kind: "type", body: `${head}${name}${also.length ? ` (and ${also.join(", ")})` : ""} {\n${lines.join("\n")}\n}` }
    }
    if (ts.isTypeAliasDeclaration(d)) return { kind: "type", body: `${head}type ${name} = ${text(d.type)}` }
    const fn = functionOf(d)
    if (/^[A-Z][a-z]/.test(name) && fn) {
        const first = fn.parameters[0]
        if (!first) return { kind: "part", body: `${head}<${name} />` }
        const type = checker.getTypeAtLocation(first)
        const { lines, also } = members(type, first.type, defaults(fn))
        const props = first.type && ts.isTypeReferenceNode(first.type) ? first.type.typeName.getText() : null
        return { kind: "part", props, body: `${head}<${name}>${also.length ? ` (and ${also.join(", ")})` : ""}\n${lines.join("\n")}` }
    }
    const type = checker.getTypeOfSymbolAtLocation(symbol, d), call = type.getCallSignatures()[0]
    if (call) return { kind: "function", body: `${head}${name}${line(checker.signatureToString(call, d, ts.TypeFormatFlags.NoTruncation))}` }
    return { kind: "value", body: `${head}${name}: ${line(checker.typeToString(type, d))}` }
}

const index = program.getSourceFile(join(src, "index.ts"))
const found = new Map()
for (const s of checker.getExportsOfModule(checker.getSymbolAtLocation(index))) {
    const at = real(s), d = at.declarations?.[0]
    const one = describe(s.name, at)
    if (!one) continue
    const file = relative(src, d.getSourceFile().fileName).split(sep).join("/")
    found.set(s.name, { ...one, file, name: s.name })
}
// The props of a part are written with the part.
for (const one of [...found.values()]) if (one.props && one.props !== one.name) found.delete(one.props)

const all = [...found.values()], kit = (o) => o.file.startsWith("kit/")
/** The types a list of parts names, and the ones those name. */
function named(parts, most = all) {
    const got = new Set(), look = (o) => { for (const t of most) if (t.kind === "type" && t !== o && !got.has(t) && new RegExp(`\\b${t.name}\\b`).test(o.body.replace(/\/\/.*$/gm, ""))) { got.add(t); look(t) } }
    parts.forEach(look)
    return most.filter((o) => got.has(o))
}
// What draws a part of your own, and what a theme is made of, have a page of their own: a screen needs neither.
const making = (o) => o.file.startsWith("kit/art/") || (o.file.startsWith("theme/") && (o.kind === "type" || /^(apply|register|get)/.test(o.name)))
const parts = all.filter((o) => kit(o) && o.kind !== "type" && !making(o))
const kitTypes = named(parts, all.filter((o) => !making(o))), rest = all.filter((o) => !making(o) && !parts.includes(o) && !kitTypes.includes(o))
const base = rest.filter((o) => o.file.startsWith("foundation/")), plain = rest.filter((o) => !base.includes(o))
const block = (title, list) => (list.length ? [`## ${title}`, "", "```ts", list.map((o) => o.body).join("\n\n"), "```", ""] : [])
const page = (title, about, ...blocks) => [`# ${title}`, "", about, "", "Written from the source by `scripts/api.mjs`: change the source, not this page. `(and X)` after a name says it takes all of `X` too.", "", ...blocks.flat()].join("\n")
const pages = {
    "kit.md": page("The game kit: every part and its props", "All a game's screen needs. How the parts work together is in [kit.md](../kit.md).",
        block("Parts", parts.filter((o) => o.kind === "part")), block("Hooks and helpers", parts.filter((o) => o.kind !== "part")), block("Types", kitTypes)),
    "components.md": page("The plain components", "For tools and menus with no game art. A game's screen uses [the kit](kit.md).",
        block("Components", plain.filter((o) => o.kind === "part")), block("Hooks and helpers", plain.filter((o) => o.kind !== "part" && o.kind !== "type")), block("Types", plain.filter((o) => o.kind === "type"))),
    "foundation.md": page("Focus, overlays and motion", "What the components are built on, for a control or an overlay of your own.",
        block("Parts", base.filter((o) => o.kind === "part")), block("Hooks and helpers", base.filter((o) => o.kind !== "part" && o.kind !== "type")), block("Types", base.filter((o) => o.kind === "type"))),
    "theme.md": page("What a theme is made of", "For making a theme, or a part of your own that wears one. What each field looks like is in [kit.md](../kit.md).",
        block("Drawing a theme's art", all.filter((o) => making(o) && o.kind !== "type")), block("Types", all.filter((o) => making(o) && o.kind === "type"))),
}

const check = process.argv.includes("--check"), wrong = []
mkdirSync(out, { recursive: true })
for (const [name, text] of Object.entries(pages)) {
    const at = join(out, name)
    if (text.length > MOST) wrong.push(`docs/api/${name} is ${text.length} characters, over the ${MOST} an agent sees in one piece`)
    if (!check) writeFileSync(at, text)
    else if (!existsSync(at) || readFileSync(at, "utf8").replace(/\r\n/g, "\n") !== text) wrong.push(`docs/api/${name} is out of date: run \`npm run docs\``)
    console.log(`docs/api/${name}: ${text.length} characters`)
}
if (wrong.length) { console.error(wrong.join("\n")); process.exit(1) }
