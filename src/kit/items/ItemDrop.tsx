import { useEffect, useRef, type ReactNode } from "react"
import { View, type ViewStyle } from "onejs-react"
import { useItemDrag } from "./ItemDrag"

/** A place of any shape that takes a dragged item: a person's card, a chest, a stove. Inside an `ItemDrag`. */
export function ItemDrop({ place, children, style }: { place: string; children?: ReactNode; style?: ViewStyle }) {
    const ref = useRef<any>(null)
    const register = useItemDrag()?.register
    useEffect(() => register?.(place, ref), [place, register])
    return <View ref={ref} style={style}>{children}</View>
}
