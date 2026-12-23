import { View } from "onejs-react"
import type { ViewStyle } from "onejs-react"
import { useArt } from "./context"
import type { Ornament, OrnamentPlace } from "./types"

/** What the theme sticks onto a part: tape, a bow, a crest. Last inside the part, so it lies on top. */
export function Ornaments({ place }: { place: OrnamentPlace }) {
    const art = useArt()
    return art.ornaments(place).map((ornament, i) => (
        <View key={i} pickingMode="Ignore" style={{ ...placed(ornament), backgroundImage: art.picture(ornament.image) }} />
    ))
}

function placed({ at, width, height, shift = [0, 0], rotate }: Ornament): ViewStyle {
    const x = /left/i.test(at) ? "0%" : /right/i.test(at) ? "100%" : "50%"
    const y = /top/i.test(at) ? "0%" : /bottom/i.test(at) ? "100%" : "50%"
    return {
        position: "absolute", width, height, left: x, top: y,
        marginLeft: shift[0] - width / 2, marginTop: shift[1] - height / 2,
        ...(rotate ? { rotate } : null),
    }
}
