import type { Texture } from "onejs-react"
import type { IconName } from "../icons"
import type { PieceName } from "../art"

export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary"

/** What the kit shows of an item. Your own item type can carry more. */
export interface ItemLook {
    name: string
    /** A name in the theme's `items`, or a picture of your own. */
    picture?: string | Texture
    /** A sign, for something with no picture. */
    icon?: IconName
    rarity?: Rarity
    count?: number
    /** One line under the name: "One-handed sword". */
    kind?: string
    stats?: readonly ItemStat[]
    text?: string
    /** What it takes to use it, and whether the player has that. */
    needs?: readonly { text: string; met: boolean }[]
    price?: number
}

export interface ItemStat {
    label: string
    value: string | number
    /** Better or worse than what is worn now. Shown after the value. */
    change?: number
}

export const RARITY_PIECE: Record<Rarity, PieceName> = {
    common: "slotCommon", uncommon: "slotUncommon", rare: "slotRare", epic: "slotEpic", legendary: "slotLegendary",
}
