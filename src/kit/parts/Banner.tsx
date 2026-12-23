import { View, type ViewStyle } from "onejs-react"
import { Appear, Art, padOf, useArt } from "../art"
import { Say } from "./Say"

/** A big moment across the screen: "Victory", "Level 12". */
export function Banner({ title, text, width = 640, style }: { title: string; text?: string; width?: number; style?: ViewStyle }) {
    const art = useArt()
    return (
        <Appear from={art.motion.window} pickingMode="Ignore" style={{ width, minHeight: 110, alignItems: "center", justifyContent: "center", flexShrink: 0, ...padOf(art.piece("banner"), 16), ...style }}>
            <Art name="banner" />
            <Say as="title" align="center" style={{ fontSize: 40 }}>{title}</Say>
            {text ? <View pickingMode="Ignore"><Say align="center" tone="onTitle">{text}</Say></View> : null}
        </Appear>
    )
}
