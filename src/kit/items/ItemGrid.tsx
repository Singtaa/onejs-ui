import type { ReactNode } from "react"
import { View, type ViewStyle } from "onejs-react"
import { Art, padOf, useArt } from "../art"
import { ItemSlot, type ItemSlotProps } from "./ItemSlot"
import type { ItemLook } from "./types"

export interface ItemGridProps<T extends ItemLook> {
    items: readonly (T | null | undefined)[]
    columns: number
    /** Names the slots `name:0`, `name:1` and so on, for an `ItemDrag`. */
    name?: string
    selected?: number
    onSelect?: (index: number) => void
    slotSize?: number
    hint?: string | ((item: T, index: number) => string | undefined)
    /** More for one slot. */
    slot?: (item: T | null | undefined, index: number) => Partial<ItemSlotProps> | undefined
    /** Sink the grid into the window. Default true. */
    framed?: boolean
    style?: ViewStyle
    children?: ReactNode
}

/** A bag: slots in rows. The arrow keys and a gamepad's stick move between them. */
export function ItemGrid<T extends ItemLook>({ items, columns, name, selected, onSelect, slotSize, hint, slot, framed = true, style }: ItemGridProps<T>) {
    const art = useArt()
    const { slotGap } = art.metrics
    const rows = Array.from({ length: Math.ceil(items.length / columns) }, (_, row) => items.slice(row * columns, (row + 1) * columns))
    return (
        <View style={{ alignSelf: "flex-start", ...(framed ? padOf(art.piece("inset"), 12) : null), ...style }}>
            {framed ? <Art name="inset" /> : null}
            {rows.map((line, row) => (
                <View key={row} style={{ flexDirection: "row", marginTop: row === 0 ? 0 : slotGap }}>
                    {line.map((item, column) => {
                        const index = row * columns + column
                        return (
                            <ItemSlot
                                key={index}
                                item={item}
                                place={name === undefined ? undefined : `${name}:${index}`}
                                size={slotSize}
                                selected={selected === index}
                                onClick={onSelect ? () => onSelect(index) : undefined}
                                hint={item ? typeof hint === "function" ? hint(item, index) : hint : undefined}
                                {...slot?.(item, index)}
                                style={{ marginLeft: column === 0 ? 0 : slotGap }}
                            />
                        )
                    })}
                </View>
            ))}
        </View>
    )
}
