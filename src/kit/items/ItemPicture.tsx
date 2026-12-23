import { View, type ViewStyle } from "onejs-react"
import { useArt } from "../art"
import { Icon } from "../icons"
import type { ItemLook } from "./types"

/** An item's picture, or its sign if it has none. */
export function ItemPicture({ item, size, style }: { item: ItemLook; size: number; style?: ViewStyle }) {
    const art = useArt()
    const picture = typeof item.picture === "string" ? art.item(item.picture) : item.picture
    if (picture === undefined) return <Icon name={item.icon ?? "bag"} size={size * 0.7} tone="onInset" style={{ margin: size * 0.15, ...style }} />
    return <View pickingMode="Ignore" style={{ width: size, height: size, flexShrink: 0, backgroundImage: picture, ...style }} />
}
