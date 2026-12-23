import type { Font, Texture } from "onejs-react"

/**
 * How a theme's pictures and fonts are fetched. A name is a `Resources` path in
 * a Unity project, and one of the cart's files in an OJPlay cart, so the host
 * says how to load one and the theme file stays the same.
 */
export interface ArtLoader {
    picture: (name: string) => Texture | Promise<Texture>
    font: (name: string) => Font | Promise<Font>
}

declare const CS: any

const withoutExtension = (name: string) => name.replace(/\.(png|jpg|ttf|otf)$/i, "")

const resources: ArtLoader = {
    picture: (name) => found(CS.UnityEngine.Resources.Load(withoutExtension(name), CS.UnityEngine.Texture2D), name),
    font: (name) => found(CS.UnityEngine.Resources.Load(withoutExtension(name)), name),
}

function found<T>(asset: T | null | undefined, name: string): T {
    if (asset === null || asset === undefined) throw new Error(`no asset at Resources/${withoutExtension(name)}`)
    return asset
}

let loader: ArtLoader = resources
const pictures = new Map<string, Texture>()
const fonts = new Map<string, Font>()

/**
 * Sets how themes load their art. Call it before the first render.
 *
 * ```ts
 * import { loadTexture, loadFont } from "oj"
 * setArtLoader({ picture: loadTexture, font: loadFont })
 * ```
 */
export function setArtLoader(next: ArtLoader): void {
    loader = next
    pictures.clear()
    fonts.clear()
}

export const getPicture = (name: string) => pictures.get(name)
export const getFont = (name: string) => fonts.get(name)

/**
 * Loads what is not loaded yet. Returns null when everything is there at once,
 * as it is from `Resources`, so a theme needs no empty first frame in Unity.
 * A file that fails is reported once and its part is drawn flat.
 */
export function loadArt(pictureNames: readonly string[], fontNames: readonly string[], crisp = false): Promise<void> | null {
    const waiting: Promise<void>[] = []
    const fetchInto = <T,>(names: readonly string[], cache: Map<string, T>, load: (name: string) => T | Promise<T>, ready?: (asset: T) => void) => {
        for (const name of names) {
            if (cache.has(name)) continue
            const keep = (asset: T) => { ready?.(asset); cache.set(name, asset) }
            const fail = (error: unknown) => console.error(`[onejs-ui] could not load the theme's ${name}:`, error)
            try {
                const asset = load(name)
                if (isPromise(asset)) waiting.push(asset.then(keep, fail))
                else keep(asset)
            } catch (error) {
                fail(error)
            }
        }
    }
    fetchInto(pictureNames, pictures, loader.picture, crisp ? sharpen : undefined)
    fetchInto(fontNames, fonts, loader.font)
    return waiting.length > 0 ? Promise.all(waiting).then(() => {}) : null
}

function sharpen(texture: Texture) {
    try { (texture as any).filterMode = CS.UnityEngine.FilterMode.Point } catch {}
}

// A C# object answers any member name with a proxy, `then` included, so ask what it is.
function isPromise<T>(value: T | Promise<T>): value is Promise<T> {
    return value instanceof Promise
}
