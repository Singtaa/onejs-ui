import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { View } from "onejs-react"
import { moveElement, useArt } from "../art"
import { hitTest, OnTop, useScreen, type Box } from "../screen"
import { ItemPicture } from "./ItemPicture"
import type { ItemLook } from "./types"

/** What is being dragged, for a place that draws its own answer to it. */
export interface ItemDragState {
    /** The place the held item came from. Null when nothing is held. */
    from: string | null
    /** The place the held item is over. */
    over: string | null
    /** Whether a place takes the item that is held. Undefined when nothing is held or it does not matter. */
    takes: (place: string) => boolean | undefined
}

export interface ItemDragContext extends ItemDragState {
    register: (place: string, ref: { current: any }) => () => void
    start: (place: string, item: ItemLook, x: number, y: number) => void
    move: (x: number, y: number) => void
    end: (x: number, y: number) => void
    cancel: () => void
}

const DragContext = createContext<ItemDragContext | null>(null)
/** All of the drag, for the kit's own slots. */
export const useDragContext = () => useContext(DragContext)
/** What is being dragged in the `ItemDrag` around this part. Null without one. */
export const useItemDrag = (): ItemDragState | null => useContext(DragContext)

export interface ItemDragProps {
    /** A slot's item was dropped on another slot. The names are the slots' `place`. */
    onMove: (from: string, to: string) => void
    /** Dropped where there is no slot. */
    onDropOutside?: (from: string) => void
    /** Whether a place takes what is held: those that do light up, the others go dim. Undefined leaves a slot as it is. */
    fits?: (from: string, to: string) => boolean | undefined
    children?: ReactNode
}

/** Lets items be dragged between the `ItemSlot`s inside it that have a `place`. */
export function ItemDrag({ onMove, onDropOutside, fits, children }: ItemDragProps) {
    const screen = useScreen()
    const { metrics } = useArt()
    const slots = useRef(new Map<string, { current: any }>())
    const ghost = useRef<any>(null)
    const at = useRef({ x: 0, y: 0 })
    const [held, setHeld] = useState<{ place: string; item: ItemLook } | null>(null)
    const [over, setOver] = useState<string | null>(null)
    // Slots stand still while something is held, so they are measured once.
    const boxes = useRef<[string, Box][]>([])
    const live = useRef({ onMove, onDropOutside, fits, held })
    useEffect(() => { live.current = { onMove, onDropOutside, fits, held } })

    const size = metrics.slot
    const put = useCallback((x: number, y: number) => {
        const spot = screen.toUnits({ x, y, width: 0, height: 0 })
        at.current = { x: spot.x - size / 2, y: spot.y - size / 2 }
        moveElement(ghost.current, at.current)
    }, [screen, size])

    const drag = useMemo<ItemDragContext>(() => ({
        from: held?.place ?? null,
        over,
        takes: (place) => held === null || place === held.place ? undefined : live.current.fits?.(held.place, place),
        register: (place, ref) => {
            slots.current.set(place, ref)
            return () => { if (slots.current.get(place) === ref) slots.current.delete(place) }
        },
        start: (place, item, x, y) => {
            boxes.current = []
            for (const [name, ref] of slots.current) if (ref.current?.worldBound) boxes.current.push([name, ref.current.worldBound])
            put(x, y)
            setHeld({ place, item })
        },
        move: (x, y) => { put(x, y); setOver(hitTest(boxes.current, x, y)) },
        cancel: () => { setHeld(null); setOver(null) },
        end: (x, y) => {
            const now = live.current
            setHeld(null)
            setOver(null)
            if (now.held === null) return
            const to = hitTest(boxes.current, x, y)
            if (to === null) now.onDropOutside?.(now.held.place)
            else if (to !== now.held.place) now.onMove(now.held.place, to)
        },
    }), [held, over, put])

    return (
        <DragContext.Provider value={drag}>
            {children}
            {held === null ? null : (
                <OnTop layer="drag">
                    <View ref={ghost} pickingMode="Ignore" style={{ position: "absolute", left: 0, top: 0, width: size, height: size, alignItems: "center", justifyContent: "center", translate: [at.current.x, at.current.y], scale: 1.12 }}>
                        <ItemPicture item={held.item} size={size * 0.86} />
                    </View>
                </OnTop>
            )}
        </DragContext.Provider>
    )
}
