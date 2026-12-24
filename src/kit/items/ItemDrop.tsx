import { useEffect, useRef, type ReactNode } from "react"
import { View, type ViewStyle } from "onejs-react"
import { useDragContext } from "./ItemDrag"

/** A place of any shape that takes a dragged item: a person's card, a chest, a stove. Inside an `ItemDrag`, whose `fits` dims it when it does not take what is held. */
export function ItemDrop({ place, children, style }: { place: string; children?: ReactNode; style?: ViewStyle }) {
    const ref = useRef<any>(null)
    const drag = useDragContext()
    const register = drag?.register
    useEffect(() => register?.(place, ref), [place, register])
    const takes = drag?.takes(place)
    return (
        <View ref={ref} style={{ ...(takes === false ? { opacity: 0.35 } : null), ...style }}>{children}</View>
    )
}
