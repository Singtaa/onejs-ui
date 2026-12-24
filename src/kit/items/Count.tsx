import { View } from "onejs-react"
import { Art, padOf, useArt } from "../art"
import { Say } from "../parts/Say"

/** How many, in a slot's bottom right corner: on the theme's plate when it has one. */
export function Count({ of, side }: { of: number; side: number }) {
    const art = useArt()
    if (!art.has("count")) return <Say as="count" style={{ position: "absolute", right: side * 0.1, bottom: side * 0.06 }}>{of}</Say>
    return (
        <View pickingMode="Ignore" style={{ position: "absolute", right: 0, bottom: 0, ...padOf(art.piece("count"), 4) }}>
            <Art name="count" />
            <Say as="count">{of}</Say>
        </View>
    )
}
