import { View, type ViewStyle } from "onejs-react"
import { thousands } from "../../utils/thousands"
import { Art, padOf, useArt } from "../art"
import { Icon } from "../icons"
import { Say, type SayProps, type SayTone } from "./Say"

export interface PriceProps {
    amount: number
    /** What the player has. The price turns to the loss colour when it is not enough. */
    have?: number
    tone?: SayTone
    /** The number's role. Default `number`. */
    as?: SayProps["as"]
    /** The coin's. */
    size?: number
    style?: ViewStyle
}

/** A coin and a number. */
export function Price({ amount, have, tone = "onInset", as = "number", size = 20, style }: PriceProps) {
    const short = have !== undefined && have < amount
    return (
        <View pickingMode="Ignore" style={{ flexDirection: "row", alignItems: "center", flexShrink: 0, ...style }}>
            <Coin size={size} />
            <Say as={as} tone={short ? "loss" : tone} style={{ marginLeft: 6, flexShrink: 0 }}>{thousands(amount)}</Say>
        </View>
    )
}

function Coin({ size }: { size: number }) {
    return useArt().has("coin")
        ? <View pickingMode="Ignore" style={{ width: size, height: size }}><Art name="coin" /></View>
        : <Icon name="star" size={size} tone="accent" />
}

/** What the player has to spend, in a plate of its own. */
export function Currency({ amount, style }: { amount: number; style?: ViewStyle }) {
    const art = useArt()
    return (
        <View style={{ height: 40, justifyContent: "center", flexShrink: 0, ...padOf(undefined, 0), paddingLeft: 14, paddingRight: 16, ...style }}>
            <Art name={art.has("field") ? "field" : "inset"} />
            <Price amount={amount} size={24} />
        </View>
    )
}
