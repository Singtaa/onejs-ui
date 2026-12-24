import { useContext, useEffect, useRef } from "react"
import { View, type PointerEventData, type ViewStyle } from "onejs-react"
import { Art, useArt } from "../art"
import { usePointerDrag } from "../drag"
import { Icon, type IconName } from "../icons"
import { usePointing, useScreen, WindowContext } from "../screen"
import { Press } from "../parts/Press"
import { Count } from "./Count"
import { ItemPicture } from "./ItemPicture"
import { ItemCards, NameCard } from "./ItemTooltip"
import { useDragContext } from "./ItemDrag"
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
    /** What belongs here, shown faintly while it is empty: a sign, or an item's picture. */
    empty?: IconName | ItemLook
    /** What belongs here, in words: shown when the player points at it while it is empty. */
    name?: string
    /** Show the item's card on hover and focus. Default true. */
    tip?: boolean
    /** The card's last line: what a click does. */
    hint?: string
    onClick?: (e: PointerEventData) => void
    onHover?: () => void
    /** The mouse is on the row around the slot, which shows the card as the slot itself does. */
    pointed?: boolean
    style?: ViewStyle
}

/** One place for an item. */
export function ItemSlot({ item, place, size, selected = false, disabled = false, locked = false, fresh = false, empty, name, tip = true, hint, onClick, onHover, pointed: around = false, style }: ItemSlotProps) {
    const { metrics } = useArt()
    const screen = useScreen()
    const drag = useDragContext()
    const window = useContext(WindowContext)
    const pointed = usePointing()
    const ref = useRef<any>(null)
    const side = size ?? metrics.slot
    const has = item !== null && item !== undefined && !locked
    const register = drag?.register
    useEffect(() => place === undefined ? undefined : register?.(place, ref), [place, register])

    const over = useRef(false)
    const show = () => {
        if (!over.current) {
            // Focus that no key moved here, such as a window's when it closes, is not the player looking.
            if (!pointed.byKeys) return
            pointed.focused = ref.current
        }
        onHover?.()
        if (has) pointed.on(ref.current, item)
        else pointed.off(ref.current)
        if (tip && has) screen.showTip(ref.current, <ItemCards item={item} hint={hint} />, window?.box.current, window?.tips)
        else if (tip && name !== undefined && !locked) screen.showTip(ref.current, <NameCard name={name} />)
        else screen.hideTip(ref.current)
    }
    const hide = () => { screen.hideTip(ref.current); pointed.off(ref.current) }
    // The card follows the item: a slot that is emptied or refilled under the pointer.
    const shown = useRef(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { if (shown.current) show() }, [item, hint])
    const enter = () => { over.current = shown.current = true; if (drag?.from == null) show() }
    const leave = () => { over.current = shown.current = false; hide() }
    const wasAround = useRef(false)
    useEffect(() => {
        if (around !== wasAround.current) (around ? enter : leave)()
        wasAround.current = around
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [around])
    useEffect(() => { const slot = ref.current; return () => { screen.hideTip(slot); pointed.off(slot) } }, [screen, pointed])

    const dragged = useRef(false)
    const pull = usePointerDrag(ref, {
        after: 8,
        onStart: (e) => { dragged.current = true; hide(); if (has && place !== undefined) drag?.start(place, item, e.x, e.y) },
        onMove: (_dx, _dy, e) => drag?.move(e.x, e.y),
        onEnd: (e, moved) => { if (moved) drag?.end(e.x, e.y) },
        onLost: () => drag?.cancel(),
    })
    // A press that empties the slot still has to let go of the pointer, so only its start asks for an item.
    const takes = place === undefined ? undefined : drag?.takes(place)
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
            onPointerEnter={enter}
            onPointerLeave={() => { if (!around) leave() }}
            style={{ width: side, height: side, ...(takes === false ? { opacity: 0.35 } : null), ...style }}
        >
            {has ? (
                <ItemPicture item={item} size={side * 0.82} style={drag?.from === place && place !== undefined ? { opacity: 0.3 } : disabled ? { opacity: 0.4 } : undefined} />
            ) : locked ? (
                <Icon name="lock" size={side * 0.4} tone="onSlot" style={{ opacity: 0.75 }} />
            ) : !empty || (place !== undefined && drag?.over === place) ? null : typeof empty === "string" ? (
                <Icon name={empty} size={side * 0.5} tone="onSlot" style={{ opacity: 0.45 }} />
            ) : <ItemPicture item={empty} size={side * 0.82} style={{ opacity: 0.18 }} />}
            {has && item.count !== undefined && item.count > 1 ? <Count of={item.count} side={side} /> : null}
            {fresh && has ? <View pickingMode="Ignore" style={{ position: "absolute", right: -3, top: -3, width: 16, height: 16 }}><Art name="badge" round={8} /></View> : null}
            {selected || takes ? <Art name="slotSelected" /> : null}
        </Press>
    )
}
