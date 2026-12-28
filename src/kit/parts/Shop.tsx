import { useEffect, useRef, useState } from "react"
import { View, type PointerEventData, type ViewStyle } from "onejs-react"
import { focusElement, focusFirstIn } from "../../foundation/focus"
import { thousands } from "../../utils/thousands"
import { Art, HOST_CLASS, useArt } from "../art"
import { Icon } from "../icons"
import { ItemSlot } from "../items/ItemSlot"
import type { ItemLook } from "../items/types"
import { usePointing, useWords } from "../screen"
import { Price } from "./Currency"
import { KitButton } from "./KitButton"
import { Say } from "./Say"
import { ScrollArea } from "./ScrollArea"

export interface ShopProps<T extends ItemLook> {
    items: readonly T[]
    /** What the player has to spend. */
    have: number
    /** May give back why it cannot be bought ("Your bag is full"): the row says it for a moment. Too little money it says by itself. */
    onBuy: (item: T, index: number) => string | void
    /** The word for a button that buys, such as "Buy". A press on a row then only chooses it, and the button comes up in it. Without this a press on a row buys at once. */
    buy?: string
    columns?: number
    /** Words in place of the price: "Sold". The row cannot be pressed. */
    closed?: (item: T) => string | undefined
    /** "right" gives the price the row's right end and keeps it there in a closed row, with the main number under the name. For goods bought by price. Default "under", with the main number at the right. */
    priceAt?: "under" | "right"
    style?: ViewStyle
}

/** What is for sale: a row each with picture, name, what it is, price and main number. */
export function Shop<T extends ItemLook>({ items, have, onBuy, buy, columns = 2, closed, priceAt = "under", style }: ShopProps<T>) {
    const { metrics } = useArt()
    const [width, setWidth] = useState(0)
    const [chosen, setChosen] = useState<number | null>(null)
    const list = useRef<any>(null)
    // With less room than this for the words, the main number moves under the name.
    const narrow = (width - (columns - 1) * metrics.slotGap) / columns < metrics.slot + 226
    const lines = Array.from({ length: Math.ceil(items.length / columns) }, (_, row) => items.slice(row * columns, (row + 1) * columns))
    return (
        <ScrollArea style={style}>
            <View ref={list} onGeometryChanged={(e) => { const across = e.newRect.width; if (e.target === e.currentTarget) setWidth(across) }} style={{ visibility: width > 0 ? "visible" : "hidden" }}>
                {lines.map((line, row) => (
                    <View key={row} style={{ flexDirection: "row", marginTop: row === 0 ? 0 : metrics.slotGap }}>
                        {Array.from({ length: columns }, (_, column) => {
                            const item = line[column]
                            const gap = column === 0 ? 0 : metrics.slotGap
                            const at = row * columns + column
                            return item === undefined
                                ? <View key={column} style={{ flexGrow: 1, flexBasis: 0, padding: CARD_PAD, marginLeft: gap }} />
                                : <ShopCard key={column} item={item} have={have} narrow={narrow} priceAt={priceAt} closed={closed?.(item)} buy={buy} chosen={chosen === at} onChoose={() => setChosen(at)} onBuy={() => onBuy(item, at)} onClosed={() => focusFirstIn(list.current)} style={{ flexGrow: 1, flexBasis: 0, marginLeft: gap }} />
                        })}
                    </View>
                ))}
            </View>
        </ScrollArea>
    )
}

const CARD_PAD = 8
const WRAP = { flexShrink: 1, whiteSpace: "normal" } as const

interface ShopCardProps {
    item: ItemLook
    have: number
    narrow: boolean
    priceAt: "under" | "right"
    closed?: string
    buy?: string
    chosen: boolean
    onChoose: () => void
    onBuy: () => string | void
    /** The row can no longer take the focus it had. */
    onClosed: () => void
    style?: ViewStyle
}

function ShopCard({ item, have, narrow, priceAt, closed, buy, chosen, onChoose, onBuy, onClosed, style }: ShopCardProps) {
    const { metrics } = useArt()
    const words = useWords()
    const [refused, setRefused] = useState<string | null>(null)
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
    useEffect(() => () => {
        if (timer.current !== undefined) clearTimeout(timer.current)
    }, [])
    const price = item.price ?? 0
    const row = useRef<any>(null)
    const button = useRef<any>(null)
    const pointing = usePointing()
    const [pointed, setPointed] = useState(false)
    const purchase = () => {
        const reason = (onBuy() as string | undefined) ?? (price > have ? words.short(price - have) : null)
        if (timer.current !== undefined) clearTimeout(timer.current)
        setRefused(reason)
        if (reason !== null) timer.current = setTimeout(() => setRefused(null), 2200)
    }
    // What the player cannot pay for says so at the first press.
    const ready = buy !== undefined && chosen && closed === undefined && price <= have
    const byKeys = useRef(false)
    const press = (e: PointerEventData) => {
        byKeys.current = e.pointerId === -1
        if (buy !== undefined) onChoose()
        if (buy === undefined || price > have) purchase()
        else if (ready && byKeys.current) focusElement(button.current)
    }
    // With keys the focus goes on to the button, and back to the row when the money runs out. A row that has closed takes none: then the first one that does.
    const wasReady = useRef(false)
    useEffect(() => {
        if (byKeys.current && ready) focusElement(button.current)
        else if (byKeys.current && wasReady.current && chosen && !focusFirstIn(row.current)) onClosed()
        wasReady.current = ready
    }, [ready, chosen])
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
    // A narrow row has no room beside the price, so there the button takes its place and says it.
    const inPriceLine = mainUnder && !atRight
    const buyButton = !ready ? null : (
        <KitButton
            ref={button} intent="primary" size="sm"
            onClick={(e) => { e.stopPropagation(); byKeys.current = e.pointerId === -1; purchase() }}
            style={{ position: "absolute", ...(inPriceLine ? { left: -2, height: 32, paddingLeft: 12, paddingRight: 12 } : { right: CARD_PAD }), ...(refused === null ? null : { opacity: 0 }) }}
        >
            {inPriceLine || atRight ? `${buy} ${thousands(price)}` : buy}
        </KitButton>
    )
    const priceLine = (
        <View pickingMode="Ignore" style={{ flexDirection: "row", alignItems: "center", marginTop: 2 }}>
            {/* The price keeps its height when words stand in for it, or the row would jump. */}
            {said === null ? <Price amount={price} have={have} style={buyButton && inPriceLine ? { visibility: "hidden" } : undefined} /> : <View pickingMode="Ignore" style={{ width: 0, overflow: "hidden", visibility: "hidden" }}><Price amount={price} style={{ width: 200 }} /></View>}
            {said}
            {inPriceLine ? buyButton : null}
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
        <View ref={row} className={HOST_CLASS} onClick={closed === undefined ? press : undefined} onPointerEnter={(e) => { if (pointing.byMouse(e)) setPointed(true) }} onPointerLeave={() => setPointed(false)} style={{ flexDirection: "row", alignItems: "center", padding: CARD_PAD, ...style }}>
            <Art name="inset" />
            <ItemSlot item={item} size={metrics.slot} selected={buy !== undefined && chosen} pointed={pointed} disabled={closed !== undefined} onClick={(e) => { e.stopPropagation(); press(e) }} hint={closed} />
            <View pickingMode="Ignore" style={{ flexGrow: 1, flexShrink: 1, flexBasis: 0, marginLeft: 10 }}>
                <Say tone="onInset" style={{ whiteSpace: "normal" }}>{item.name}</Say>
                {atRight ? why ?? mainLine : mainLine}
                {atRight ? shut : priceLine}
            </View>
            {ready ? <View pickingMode="Ignore" style={{ visibility: "hidden" }}>{atRight ? bigPrice : mainColumn}</View> : atRight ? bigPrice : mainColumn}
            {inPriceLine ? null : buyButton}
        </View>
    )
}
