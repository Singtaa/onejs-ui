import type { ReactNode } from "react"
import { View } from "onejs-react"
import { Art, Ornaments, padOf, useArt } from "../art"
import { Say, type SayTone } from "../parts/Say"
import { Price } from "../parts/Currency"
import { Divider } from "../parts/Divider"
import { useTipSide, useWords } from "../screen"
import type { ItemLook, Rarity } from "./types"

const RARITY_TONE: Record<Rarity, SayTone> = {
    common: "onTooltip", uncommon: "onTooltipUncommon", rare: "onTooltipRare", epic: "onTooltipEpic", legendary: "onTooltipLegendary",
}

const CARD_WIDTH = 290

function Card({ width = CARD_WIDTH, children }: { width?: number; children: ReactNode }) {
    return (
        <View pickingMode="Ignore" style={{ width, flexShrink: 0, ...padOf(useArt().piece("tooltip"), 16) }}>
            <Art name="tooltip" />
            {children}
            <Ornaments place="tooltip" />
        </View>
    )
}

const Line = ({ top = 2, left, right }: { top?: number; left: ReactNode; right: ReactNode }) => (
    <View pickingMode="Ignore" style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: top }}>{left}{right}</View>
)

export interface ItemTooltipProps {
    item: ItemLook
    /** A line at the bottom: what a click does. Left out while something the item needs is missing. */
    hint?: string
    /** A line over the name: "Worn now". */
    heading?: string
    width?: number
}

/**
 * What an item is, as a card. Always in one order: name in its rarity's colour, where it is worn and what it is,
 * its numbers with the main one larger, what it needs, a line of its own, what changes if the player wears it, its price, what a press does.
 */
export function ItemTooltip({ item, hint, heading, width }: ItemTooltipProps) {
    const words = useWords()
    // What a click does is no news on an item the player can't use yet.
    const does = item.needs?.some((need) => !need.met) ? undefined : hint
    const own = item.stats?.filter((stat) => stat.value !== 0) ?? []
    const changes = item.stats?.filter((stat) => stat.change) ?? []
    const [first, second] = item.slot ? [item.slot, item.kind] : [item.kind, undefined]
    return (
        <Card width={width}>
            {heading ? <Say as="small" tone="onTooltipMuted">{heading}</Say> : null}
            <Say as="name" tone={RARITY_TONE[item.rarity ?? "common"]} style={{ whiteSpace: "normal" }}>{item.name}</Say>
            {first || second ? <Line left={<Say as="small" tone="onTooltipMuted">{first ?? ""}</Say>} right={<Say as="small" tone="onTooltipMuted">{second ?? ""}</Say>} /> : null}
            {own.length ? (
                <View pickingMode="Ignore" style={{ marginTop: 10 }}>
                    {own.map((stat, i) => (
                        <Line key={stat.label} left={<Say as={i === 0 ? "label" : "small"} tone="onTooltip">{stat.label}</Say>} right={<Say as={i === 0 ? "name" : "small"} tone="onTooltip">{stat.value}</Say>} />
                    ))}
                </View>
            ) : null}
            {item.use ? <Say as="small" tone="onTooltip" style={{ marginTop: 10, whiteSpace: "normal" }}>{item.use}</Say> : null}
            {item.needs?.map((need) => <Say key={need.text} as="small" tone={need.met ? "onTooltipMuted" : "onTooltipLoss"} style={{ marginTop: 6 }}>{need.text}</Say>)}
            {item.text ? <Say as="small" tone="onTooltipMuted" style={{ marginTop: 10, whiteSpace: "normal" }}>{item.text}</Say> : null}
            {changes.length ? (
                <View pickingMode="Ignore" style={{ marginTop: 10 }}>
                    <Say as="small" tone="onTooltipMuted">{words.ifWorn}</Say>
                    {changes.map(({ label, change }) => <Say key={label} as="small" tone={change! > 0 ? "onTooltipGain" : "onTooltipLoss"} style={{ marginTop: 2 }}>{`${change! > 0 ? "+" : ""}${change} ${label}`}</Say>)}
                </View>
            ) : null}
            {item.price !== undefined || does ? (
                <>
                    <Divider style={{ marginTop: 10, marginBottom: 8 }} />
                    {item.price === undefined ? null : <Line top={0} left={<Say as="label" tone="onTooltip" style={{ flexShrink: 1, marginRight: 10, whiteSpace: "normal" }}>{item.priceLabel ?? ""}</Say>} right={<Price amount={item.price} tone="onTooltip" />} />}
                    {does ? <Say as="small" tone="onTooltipMuted" style={{ marginTop: item.price === undefined ? 0 : 6, whiteSpace: "normal" }}>{does}</Say> : null}
                </>
            ) : null}
        </Card>
    )
}

/** An item's card, and beyond it a card for each thing worn in its place now (`item.worn`). What a slot shows. */
export function ItemCards({ item, hint }: { item: ItemLook; hint?: string }) {
    const words = useWords()
    // The item's own card is the one next to the pointer.
    const left = useTipSide() === "left"
    const beside = left ? { marginRight: 8 } : { marginLeft: 8 }
    if (item.worn === undefined) return <ItemTooltip item={item} hint={hint} />
    return (
        <View pickingMode="Ignore" style={{ flexDirection: left ? "row-reverse" : "row", alignItems: "flex-start" }}>
            <ItemTooltip item={item} hint={hint} />
            {item.worn.length === 0
                ? <View pickingMode="Ignore" style={beside}><Card width={CARD_WIDTH * 0.72}><Say as="small" tone="onTooltipMuted">{words.worn}</Say><Say as="label" tone="onTooltip" style={{ whiteSpace: "normal" }}>{words.nothingWorn}</Say></Card></View>
                : item.worn.map((one, i) => <View key={i} pickingMode="Ignore" style={beside}><ItemTooltip item={{ ...one, stats: one.stats?.map(({ label, value }) => ({ label, value })), price: undefined, priceLabel: undefined }} heading={words.worn} /></View>)}
        </View>
    )
}

/** What belongs in an empty slot. */
export const NameCard = ({ name }: { name: string }) => <View pickingMode="Ignore" style={{ alignItems: "flex-start" }}><View pickingMode="Ignore" style={padOf(useArt().piece("tooltip"), 12)}><Art name="tooltip" /><Say as="small" tone="onTooltip">{name}</Say></View></View>
