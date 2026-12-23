import { useRef, type RefObject } from "react"
import type { PointerEventData } from "onejs-react"

declare const CS: any

export interface PointerDragOptions {
    /** How far the pointer moves before it counts as a drag. Default 0. */
    after?: number
    onStart?: (e: PointerEventData) => void
    onMove: (dx: number, dy: number, e: PointerEventData) => void
    onEnd?: (e: PointerEventData, dragged: boolean) => void
}

/**
 * Handlers for the element behind `ref`, which the player drags. It holds the pointer while
 * it is down, so a fast drag does not run off it.
 */
export function usePointerDrag(ref: RefObject<any>, { after = 0, onStart, onMove, onEnd }: PointerDragOptions) {
    const at = useRef<{ x: number; y: number; id: number; dragging: boolean } | null>(null)
    const release = (e: PointerEventData) => {
        const now = at.current
        if (now === null || now.id !== e.pointerId) return
        at.current = null
        try { CS.UnityEngine.UIElements.PointerCaptureHelper.ReleasePointer(ref.current, e.pointerId) } catch {}
        onEnd?.(e, now.dragging)
    }
    return {
        onPointerDown: (e: PointerEventData) => {
            if (e.button !== 0) return
            at.current = { x: e.x, y: e.y, id: e.pointerId, dragging: false }
            try { CS.UnityEngine.UIElements.PointerCaptureHelper.CapturePointer(ref.current, e.pointerId) } catch {}
        },
        onPointerMove: (e: PointerEventData) => {
            const now = at.current
            if (now === null || now.id !== e.pointerId) return
            const dx = e.x - now.x
            const dy = e.y - now.y
            if (!now.dragging) {
                if (Math.abs(dx) + Math.abs(dy) <= after) return
                now.dragging = true
                onStart?.(e)
            }
            now.x = e.x
            now.y = e.y
            onMove(dx, dy, e)
        },
        onPointerUp: release,
        onPointerCancel: release,
    }
}
