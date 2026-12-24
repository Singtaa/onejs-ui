import type { ReactNode } from "react"
import type { ViewStyle } from "onejs-react"
import { Art, padOf } from "./Art"
import { useArt } from "./context"
import type { PieceName } from "./types"

const BARE: ViewStyle = {
    backgroundColor: "transparent", borderTopWidth: 0, borderRightWidth: 0, borderBottomWidth: 0, borderLeftWidth: 0, borderRadius: 0,
}

/**
 * For a component older than the kit: its ground in the theme's art. `style`
 * clears what its own sheet draws there and leaves the art's room, and `art`
 * goes in first. Both are empty when the theme has no such piece.
 */
export function useSurface(name: PieceName): { style: ViewStyle | undefined; art: ReactNode } {
    const art = useArt()
    const piece = art.piece(name)
    const font = art.font("body")
    return piece === undefined ? { style: undefined, art: null } : { style: { ...BARE, ...padOf(piece, 16), ...(font ? { fontFamily: font } : null) }, art: <Art name={name} /> }
}
