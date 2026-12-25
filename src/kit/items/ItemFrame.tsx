import { View, type ViewStyle } from "onejs-react"
import { Art, useArt } from "../art"
import { Count } from "./Count"
import { ItemPicture } from "./ItemPicture"
import { RARITY_PIECE, type ItemLook } from "./types"

export interface ItemFrameProps {
    item: ItemLook
    size?: number
    /** Fainter, for something the player can't have now. */
    faint?: boolean
    style?: ViewStyle
}

/** An item's picture in the frame of its rarity, to look at and not to press: beside a name, in a row, large on a page. */
export function ItemFrame({ item, size, faint = false, style }: ItemFrameProps) {
    const { metrics } = useArt()
    const side = size ?? metrics.slot
    return (
        <View pickingMode="Ignore" style={{ width: side, height: side, flexShrink: 0, alignItems: "center", justifyContent: "center", ...style }}>
            <Art name={item.rarity ? RARITY_PIECE[item.rarity] : "slot"} />
            <ItemPicture item={item} size={side * 0.82} style={faint ? { opacity: 0.4 } : undefined} />
            {item.count !== undefined && item.count > 1 ? <Count of={item.count} side={side} /> : null}
        </View>
    )
}
