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
    /** Where it is worn: "Head", "Main hand". */
    slot?: string
    /** What it is: "Longsword", "Food". */
    kind?: string
    /** What it is for, in a few words, when its numbers do not say it: "For the anvil". Shown in a shop's row and on the card. */
    use?: string
    /** Its numbers, the main one first: a shop's row shows that one. A value of 0 shows only as a change. */
    stats?: readonly ItemStat[]
    text?: string
    /** What it takes to use it, and whether the player has that. */
    needs?: readonly { text: string; met: boolean }[]
    price?: number
    /** What the price is, on the card, when it is not what the thing costs: "Sells for". */
    priceLabel?: string
    /** What the player has in its place now: each gets its own card beside this one. An empty list says nothing is worn there. Leave it out for what is not worn. */
    worn?: readonly ItemLook[]
}

export interface ItemStat {
    label: string
    value: string | number
    /** How much it goes up or down if the player wears this. Comes last on the card, and a main number that goes up has an arrow in the shop. */
    change?: number
}

export const RARITY_PIECE: Record<Rarity, PieceName> = {
    common: "slotCommon", uncommon: "slotUncommon", rare: "slotRare", epic: "slotEpic", legendary: "slotLegendary",
}
