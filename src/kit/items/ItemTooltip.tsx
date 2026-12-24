import { View } from "onejs-react"
import { Art, Ornaments, padOf, useArt } from "../art"
import { Say, type SayTone } from "../parts/Say"
import { Price } from "../parts/Currency"
import { Divider } from "../parts/Divider"
import type { ItemLook, Rarity } from "./types"

const RARITY_TONE: Record<Rarity, SayTone> = {
    common: "onTooltip", uncommon: "onTooltipUncommon", rare: "onTooltipRare", epic: "onTooltipEpic", legendary: "onTooltipLegendary",
}

export interface ItemTooltipProps {
    item: ItemLook
    /** A line at the bottom: what a click does. Left out while something the item needs is missing. */
    hint?: string
    width?: number
}

/** What an item is, as a card: name in its rarity's colour, stats, what it needs, its price. */
export function ItemTooltip({ item, hint, width = 300 }: ItemTooltipProps) {
    const art = useArt()
    // What a click does is no news on an item the player can't use yet.
    const does = item.needs?.some((need) => !need.met) ? undefined : hint
    return (
        <View pickingMode="Ignore" style={{ width, ...padOf(art.piece("tooltip"), 16) }}>
            <Art name="tooltip" />
            <Say as="name" tone={RARITY_TONE[item.rarity ?? "common"]} style={{ whiteSpace: "normal" }}>{item.name}</Say>
            {item.kind ? <Say as="small" tone="onTooltipMuted">{item.kind}</Say> : null}
            {item.stats?.length ? (
                <View style={{ marginTop: 10 }}>
                    {item.stats.map((stat) => (
                        <View key={stat.label} style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 2 }}>
                            <Say as="small" tone="onTooltip">{stat.label}</Say>
                            <View style={{ flexDirection: "row" }}>
                                <Say as="small" tone="onTooltip">{stat.value}</Say>
                                {stat.change ? <Say as="small" tone={stat.change > 0 ? "onTooltipGain" : "onTooltipLoss"} style={{ marginLeft: 8 }}>{signed(stat.change)}</Say> : null}
                            </View>
                        </View>
                    ))}
                </View>
            ) : null}
            {item.text ? <Say as="small" tone="onTooltipMuted" style={{ marginTop: 10, whiteSpace: "normal" }}>{item.text}</Say> : null}
            {item.needs?.map((need) => <Say key={need.text} as="small" tone={need.met ? "onTooltipMuted" : "onTooltipLoss"} style={{ marginTop: 6 }}>{need.text}</Say>)}
            {item.price !== undefined || does ? (
                <>
                    <Divider style={{ marginTop: 10, marginBottom: 8 }} />
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                        <Say as="small" tone="onTooltipMuted">{does ?? ""}</Say>
                        {item.price === undefined ? null : <Price amount={item.price} tone="onTooltip" />}
                    </View>
                </>
            ) : null}
            <Ornaments place="tooltip" />
        </View>
    )
}

const signed = (n: number) => n > 0 ? `+${n}` : String(n)
