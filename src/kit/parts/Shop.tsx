import type { ReactNode } from "react"
import { View, type ViewStyle } from "onejs-react"
import { Art, HOST_CLASS, useArt } from "../art"
import { ItemSlot } from "../items/ItemSlot"
import type { ItemLook } from "../items/types"
import { Price } from "./Currency"
import { Say } from "./Say"
import { ScrollArea } from "./ScrollArea"

export interface ShopProps<T extends ItemLook> {
    items: readonly T[]
    /** What the player has to spend. */
    have: number
    onBuy: (item: T, index: number) => void
    columns?: number
    /** Words in place of the price: "Sold". The row cannot be pressed. */
    closed?: (item: T) => string | undefined
    style?: ViewStyle
}

/** What is for sale: a card each with picture, name and price. A press buys. */
export function Shop<T extends ItemLook>({ items, have, onBuy, columns = 2, closed, style }: ShopProps<T>) {
    const { metrics } = useArt()
    const lines = Array.from({ length: Math.ceil(items.length / columns) }, (_, row) => items.slice(row * columns, (row + 1) * columns))
    return (
        <ScrollArea style={style}>
            {lines.map((line, row) => (
                <View key={row} style={{ flexDirection: "row", marginTop: row === 0 ? 0 : metrics.slotGap }}>
                    {Array.from({ length: columns }, (_, column) => {
                        const item = line[column]
                        const gap = column === 0 ? 0 : metrics.slotGap
                        return item === undefined
                            ? <View key={column} style={{ flexGrow: 1, flexBasis: 0, marginLeft: gap }} />
                            : <ShopCard key={column} item={item} have={have} closed={closed?.(item)} onBuy={() => onBuy(item, row * columns + column)} style={{ flexGrow: 1, flexBasis: 0, marginLeft: gap }} />
                    })}
                </View>
            ))}
        </ScrollArea>
    )
}

function ShopCard({ item, have, closed, onBuy, style }: { item: ItemLook; have: number; closed?: string; onBuy: () => void; style?: ViewStyle }): ReactNode {
    const { metrics } = useArt()
    // The whole card takes a press. Keys and a gamepad land on its slot.
    return (
        <View className={HOST_CLASS} onClick={closed === undefined ? onBuy : undefined} style={{ flexDirection: "row", alignItems: "center", padding: 8, ...style }}>
            <Art name="inset" />
            <ItemSlot item={item} size={metrics.slot} disabled={closed !== undefined} onClick={(e) => { e.stopPropagation(); onBuy() }} hint={closed} />
            <View pickingMode="Ignore" style={{ flexGrow: 1, flexShrink: 1, marginLeft: 10 }}>
                <Say tone="onInset" style={{ whiteSpace: "normal" }}>{item.name}</Say>
                {closed !== undefined ? <Say as="small" tone="muted">{closed}</Say> : <Price amount={item.price ?? 0} have={have} style={{ marginTop: 4 }} />}
            </View>
        </View>
    )
}
