import { useEffect, useRef } from "react"
import { View, type PointerEventData, type ViewStyle } from "onejs-react"
import { Art, useArt } from "../art"
import { usePointerDrag } from "../drag"
import { Icon, type IconName } from "../icons"
import { useScreen } from "../screen"
import { Press } from "../parts/Press"
import { Count } from "./Count"
import { ItemPicture } from "./ItemPicture"
import { ItemTooltip } from "./ItemTooltip"
import { useItemDrag } from "./ItemDrag"
import { RARITY_PIECE, type ItemLook } from "./types"

export interface ItemSlotProps {
    item?: ItemLook | null
    /** The slot's name for dragging, inside an `ItemDrag`. */
    place?: string
    size?: number
    selected?: boolean
    disabled?: boolean
    locked?: boolean
    /** Marks an item the player has not looked at yet. */
    fresh?: boolean
    /** What belongs here, shown faintly while it is empty. */
    empty?: IconName
    /** Show the item's card on hover and focus. Default true. */
    tip?: boolean
    /** The card's last line: what a click does. */
    hint?: string
    onClick?: (e: PointerEventData) => void
    onHover?: () => void
    style?: ViewStyle
}

/** One place for an item. */
export function ItemSlot({ item, place, size, selected = false, disabled = false, locked = false, fresh = false, empty, tip = true, hint, onClick, onHover, style }: ItemSlotProps) {
    const { metrics } = useArt()
    const screen = useScreen()
    const drag = useItemDrag()
    const ref = useRef<any>(null)
    const side = size ?? metrics.slot
    const has = item !== null && item !== undefined && !locked
    const register = drag?.register
    useEffect(() => place === undefined ? undefined : register?.(place, ref), [place, register])

    const show = () => { onHover?.(); if (has && tip) screen.showTip(ref.current, <ItemTooltip item={item} hint={hint} />) }
    const hide = () => screen.hideTip(ref.current)
    // The card follows the item: a slot that is emptied or refilled under the pointer.
    const shown = useRef(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { if (shown.current) { if (has) show(); else hide() } }, [item, hint])
    useEffect(() => () => screen.hideTip(ref.current), [screen])

    const dragged = useRef(false)
    const pull = usePointerDrag(ref, {
        after: 8,
        onStart: (e) => { dragged.current = true; hide(); if (has && place !== undefined) drag?.start(place, item, e.x, e.y) },
        onMove: (_dx, _dy, e) => drag?.move(e.x, e.y),
        onEnd: (e, moved) => { if (moved) drag?.end(e.x, e.y) },
    })
    // A press that empties the slot still has to let go of the pointer, so only its start asks for an item.
    const movable = drag !== null && place !== undefined && has && !disabled

    return (
        <Press
            ref={ref}
            art={has && item.rarity ? RARITY_PIECE[item.rarity] : "slot"}
            disabled={disabled || locked}
            onClick={(e) => { if (dragged.current) dragged.current = false; else onClick?.(e) }}
            onFocus={() => { shown.current = true; show() }}
            onBlur={() => { shown.current = false; hide() }}
            {...pull}
            onPointerDown={(e) => { dragged.current = false; if (movable) pull.onPointerDown(e) }}
            onPointerEnter={() => { shown.current = true; if (drag?.from == null) show() }}
            onPointerLeave={() => { shown.current = false; hide() }}
            style={{ width: side, height: side, ...style }}
        >
            {has ? (
                <ItemPicture item={item} size={side * 0.82} style={drag?.from === place && place !== undefined ? { opacity: 0.3 } : disabled ? { opacity: 0.4 } : undefined} />
            ) : locked ? (
                <Icon name="lock" size={side * 0.4} tone="onSlot" style={{ opacity: 0.75 }} />
            ) : empty ? (
                <Icon name={empty} size={side * 0.5} tone="onSlot" style={{ opacity: 0.45 }} />
            ) : null}
            {has && item.count !== undefined && item.count > 1 ? <Count of={item.count} side={side} /> : null}
            {fresh && has ? <View pickingMode="Ignore" style={{ position: "absolute", right: -3, top: -3, width: 16, height: 16 }}><Art name="badge" round={8} /></View> : null}
            {selected ? <Art name="slotSelected" /> : null}
        </Press>
    )
}
