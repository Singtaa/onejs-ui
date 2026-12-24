import { useEffect, useRef, useState } from "react"
import { View, type ViewStyle } from "onejs-react"
import { Art, HOST_CLASS, useArt } from "../art"
import { Icon } from "../icons"
import { ItemSlot } from "../items/ItemSlot"
import type { ItemLook } from "../items/types"
import { useWords } from "../screen"
import { Price } from "./Currency"
import { Say } from "./Say"
import { ScrollArea } from "./ScrollArea"

export interface ShopProps<T extends ItemLook> {
    items: readonly T[]
    /** What the player has to spend. */
    have: number
    /** May give back why it cannot be bought ("Your bag is full"): the row says it for a moment. Too little money it says by itself. */
    onBuy: (item: T, index: number) => string | void
    columns?: number
    /** Words in place of the price: "Sold". The row cannot be pressed. */
    closed?: (item: T) => string | undefined
    /** "right" gives the price the row's right end and keeps it there in a closed row, with the main number under the name. For goods bought by price. Default "under", with the main number at the right. */
    priceAt?: "under" | "right"
    style?: ViewStyle
}

/** What is for sale: a row each with picture, name, what it is, price and main number. A press buys. */
export function Shop<T extends ItemLook>({ items, have, onBuy, columns = 2, closed, priceAt = "under", style }: ShopProps<T>) {
    const { metrics } = useArt()
    const [width, setWidth] = useState(0)
    // With less room than this for the words, the main number moves under the name.
    const narrow = (width - (columns - 1) * metrics.slotGap) / columns < metrics.slot + 226
    const lines = Array.from({ length: Math.ceil(items.length / columns) }, (_, row) => items.slice(row * columns, (row + 1) * columns))
    return (
        <ScrollArea style={style}>
            <View onGeometryChanged={(e) => { const across = e.newRect.width; if (e.target === e.currentTarget) setWidth(across) }} style={{ visibility: width > 0 ? "visible" : "hidden" }}>
                {lines.map((line, row) => (
                    <View key={row} style={{ flexDirection: "row", marginTop: row === 0 ? 0 : metrics.slotGap }}>
                        {Array.from({ length: columns }, (_, column) => {
                            const item = line[column]
                            const gap = column === 0 ? 0 : metrics.slotGap
                            return item === undefined
                                ? <View key={column} style={{ flexGrow: 1, flexBasis: 0, padding: CARD_PAD, marginLeft: gap }} />
                                : <ShopCard key={column} item={item} have={have} narrow={narrow} priceAt={priceAt} closed={closed?.(item)} onBuy={() => onBuy(item, row * columns + column)} style={{ flexGrow: 1, flexBasis: 0, marginLeft: gap }} />
                        })}
                    </View>
                ))}
            </View>
        </ScrollArea>
    )
}

const CARD_PAD = 8
const WRAP = { flexShrink: 1, whiteSpace: "normal" } as const

function ShopCard({ item, have, narrow, priceAt, closed, onBuy, style }: { item: ItemLook; have: number; narrow: boolean; priceAt: "under" | "right"; closed?: string; onBuy: () => string | void; style?: ViewStyle }) {
    const { metrics } = useArt()
    const words = useWords()
    const [refused, setRefused] = useState<string | null>(null)
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
    useEffect(() => () => clearTimeout(timer.current), [])
    const price = item.price ?? 0
    const press = () => {
        const reason = onBuy() ?? (price > have ? words.short(price - have) : null)
        clearTimeout(timer.current)
        setRefused(reason)
        if (reason !== null) timer.current = setTimeout(() => setRefused(null), 2200)
    }
    const main = item.stats?.find((stat) => stat.value !== 0)
    const about = item.use ?? [item.slot, item.kind].filter(Boolean).join(" · ")
    const atRight = priceAt === "right"
    const mainUnder = main !== undefined && (narrow || atRight)
    // After the number: before it, the arrow reads as a plus.
    const better = main?.change && main.change > 0 ? <Icon name="up" size={mainUnder ? 15 : 18} tone="gain" weight={3} style={{ marginLeft: 2 }} /> : null

    const mainLine = mainUnder ? (
        <View pickingMode="Ignore" style={{ flexDirection: "row", alignItems: "center" }}>
            <Say as="small" tone="onInset">{main.value}</Say>
            {better}
            <Say as="small" tone="muted" style={{ marginLeft: 5 }}>{main.label}</Say>
        </View>
    ) : about ? <Say as="small" tone="muted">{about}</Say> : null
    const why = refused === null ? null : <Say as="small" tone="loss" style={WRAP}>{refused}</Say>
    const shut = closed === undefined ? null : <Say as="small" tone="muted" style={WRAP}>{closed}</Say>
    const said = shut ?? why
    const priceLine = (
        <View pickingMode="Ignore" style={{ flexDirection: "row", alignItems: "center", marginTop: 2 }}>
            {/* The price keeps its height when words stand in for it, or the row would jump. */}
            {said === null ? <Price amount={price} have={have} /> : <View pickingMode="Ignore" style={{ width: 0, overflow: "hidden", visibility: "hidden" }}><Price amount={price} style={{ width: 200 }} /></View>}
            {said}
        </View>
    )
    const mainColumn = main === undefined || mainUnder ? null : (
        <View pickingMode="Ignore" style={{ flexShrink: 0, alignItems: "flex-end", marginLeft: 6, marginRight: 4 }}>
            <Say as="small" tone="muted">{main.label}</Say>
            <View pickingMode="Ignore" style={{ flexDirection: "row", alignItems: "center" }}>
                <Say as="name" tone="onInset">{main.value}</Say>
                {better}
            </View>
        </View>
    )
    const bigPrice = <Price amount={price} have={closed === undefined ? have : undefined} as="name" tone={closed === undefined ? "onInset" : "muted"} size={24} style={{ marginLeft: 6, marginRight: 4 }} />
    // The whole card takes a press. Keys and a gamepad land on its slot.
    return (
        <View className={HOST_CLASS} onClick={closed === undefined ? press : undefined} style={{ flexDirection: "row", alignItems: "center", padding: CARD_PAD, ...style }}>
            <Art name="inset" />
            <ItemSlot item={item} size={metrics.slot} disabled={closed !== undefined} onClick={(e) => { e.stopPropagation(); press() }} hint={closed} />
            <View pickingMode="Ignore" style={{ flexGrow: 1, flexShrink: 1, flexBasis: 0, marginLeft: 10 }}>
                <Say tone="onInset" style={{ whiteSpace: "normal" }}>{item.name}</Say>
                {atRight ? why ?? mainLine : mainLine}
                {atRight ? shut : priceLine}
            </View>
            {atRight ? bigPrice : mainColumn}
        </View>
    )
}
