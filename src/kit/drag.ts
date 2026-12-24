import { useEffect, useRef, type RefObject } from "react"
import type { PointerEventData } from "onejs-react"

declare const CS: any

export interface PointerDragOptions {
    /** How far the pointer moves before it counts as a drag. Default 0. */
    after?: number
    onStart?: (e: PointerEventData) => void
    onMove: (dx: number, dy: number, e: PointerEventData) => void
    onEnd?: (e: PointerEventData, dragged: boolean) => void
    /** The window lost focus while the pointer was down, so its release may never come. */
    onLost?: (dragged: boolean) => void
}

function hasFocus(): boolean {
    try { return CS.UnityEngine.Application.isFocused === true } catch { return false }
}

/**
 * Handlers for the element behind `ref`, which the player drags. It holds the pointer while
 * it is down, so a fast drag does not run off it.
 */
export function usePointerDrag(ref: RefObject<any>, { after = 0, onStart, onMove, onEnd, onLost }: PointerDragOptions) {
    const at = useRef<{ x: number; y: number; id: number; dragging: boolean } | null>(null)
    const lost = useRef(onLost)
    useEffect(() => { lost.current = onLost })
    const letGo = (id: number) => {
        at.current = null
        try { CS.UnityEngine.UIElements.PointerCaptureHelper.ReleasePointer(ref.current, id) } catch {}
    }
    // Unity sends no event for this. A game that never had focus still drags, so only the loss counts.
    const watch = (now: object, had: boolean) => {
        if (at.current !== now) return
        const has = hasFocus()
        if (had && !has) {
            const { id, dragging } = at.current
            letGo(id)
            lost.current?.(dragging)
        } else requestAnimationFrame(() => watch(now, has))
    }
    const release = (e: PointerEventData) => {
        const now = at.current
        if (now === null || now.id !== e.pointerId) return
        letGo(e.pointerId)
        onEnd?.(e, now.dragging)
    }
    return {
        onPointerDown: (e: PointerEventData) => {
            if (e.button !== 0) return
            at.current = { x: e.x, y: e.y, id: e.pointerId, dragging: false }
            try { CS.UnityEngine.UIElements.PointerCaptureHelper.CapturePointer(ref.current, e.pointerId) } catch {}
            watch(at.current, false)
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
