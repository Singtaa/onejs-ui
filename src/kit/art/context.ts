import { createContext, useContext } from "react"
import type { IconName } from "../icons/paths"
import type { Font, Texture, ViewStyle } from "onejs-react"
import { getFont, getPicture } from "./loader"
import { DEFAULT_COOLDOWN, DEFAULT_METRICS, DEFAULT_MOTION, signSize, type ArtPiece, type BarShape, type CooldownLook, type KitMetrics, type KitMotion, type Ornament, type OrnamentPlace, type PieceName, type SayTone, type TextRole, type ThemeArt } from "./types"

/** The active theme's art, loaded. */
export interface LoadedArt {
    piece: (name: PieceName) => ArtPiece | undefined
    /** Whether the theme draws this piece itself. */
    has: (name: PieceName) => boolean
    picture: (name: string | undefined) => Texture | undefined
    /** An item's picture, by the name the theme gives it. */
    item: (name: string) => Texture | undefined
    /** The theme's own picture of a sign, and how large to draw it when a part asks for `size`. */
    sign: (name: IconName, size: number) => { picture: Texture; size: number } | undefined
    font: (role: TextRole) => Font | undefined
    text: (role: TextRole) => ViewStyle | undefined
    tone: (tone: SayTone) => ViewStyle | undefined
    metrics: KitMetrics
    motion: KitMotion
    titleMark: string | undefined
    ornaments: (place: OrnamentPlace) => readonly Ornament[]
    barShape: BarShape
    cooldown: CooldownLook
    density: number
}

export function describeArt(art: ThemeArt | undefined): LoadedArt {
    const folder = art?.folder ?? ""
    const picture = (name: string | undefined) => name === undefined ? undefined : getPicture(folder + name)
    const usable = (name: PieceName) => {
        const piece = art?.pieces[name]
        return piece !== undefined && picture(piece.image) !== undefined ? piece : undefined
    }
    return {
        piece: usable,
        has: (name) => usable(name) !== undefined,
        picture,
        item: (name) => picture(art?.items?.[name]),
        sign: (name, size) => {
            const own = picture(art?.signs?.pictures[name])
            return own && { picture: own, size: signSize(size, art?.signs?.size ?? 24, art?.crisp ?? false) }
        },
        font: (role) => {
            const kind = role === "head" ? "title" : role === "count" ? "number" : role === "tab" ? "button" : undefined
            const name = art?.fonts?.[role] ?? (kind && art?.fonts?.[kind]) ?? art?.fonts?.body
            return name === undefined ? undefined : getFont(folder + name)
        },
        text: (role) => art?.text?.[role],
        tone: (tone) => art?.tones?.[tone],
        metrics: { ...DEFAULT_METRICS, ...art?.metrics },
        motion: { ...DEFAULT_MOTION, ...art?.motion },
        titleMark: art?.titleMark,
        ornaments: (place) => art?.ornaments?.[place] ?? [],
        barShape: art?.barShape ?? {},
        cooldown: { ...DEFAULT_COOLDOWN, ...art?.cooldown },
        density: art?.density ?? 2,
    }
}

export const ArtContext = createContext<LoadedArt>(describeArt(undefined))

/** The active theme's pictures, fonts and sizes, for a part of your own. */
export function useArt(): LoadedArt {
    return useContext(ArtContext)
}
