import { useCallback, useLayoutEffect, useRef, type ReactNode } from "react"
import { View } from "onejs-react"
import { getFocusedElement, focusElement, focusFirstIn, isWithin } from "./focusUtils"

export interface FocusScopeProps {
  /** Focus the first focusable descendant on mount. Default true. */
  autoFocus?: boolean
  /** Restore focus to the previously focused element on unmount. Default true. */
  restoreFocus?: boolean
  /**
   * Keep focus inside the scope. When focus leaves (keyboard or gamepad, in any
   * direction), it is pulled back to the first focusable inside. When it goes
   * nowhere (a press on something that takes no focus), it returns to the element
   * that had it. Default true.
   */
  trap?: boolean
  className?: string
  children?: ReactNode
}

/**
 * Manages focus for an overlay/region: autofocus on open, focus restoration on
 * close, and an optional focus trap.
 *
 * The trap listens for `focusout` bubbling up from descendants; if focus landed
 * outside the scope or on nothing, it returns focus inside on the next frame.
 * This works for both Tab/Next/Previous and spatial arrow/D-pad navigation. Used
 * by Dialog and Drawer.
 *
 * It listens for keys and navigation too, which reach the scope before the panel's
 * root: so focus is back before the focus ring, which looks a frame after the same
 * events there, is drawn on what it had moved to.
 */
export function FocusScope({
  autoFocus = true,
  restoreFocus = true,
  trap = true,
  className,
  children,
}: FocusScopeProps) {
  const rootRef = useRef<any>(null)
  const mountedRef = useRef(true)
  /** Where focus last moved to inside the scope. */
  const lastRef = useRef<any>(null)

  useLayoutEffect(() => {
    mountedRef.current = true
    // Capture before autofocus so restore returns to the pre-open element.
    const saved = restoreFocus ? getFocusedElement() : null
    if (autoFocus && rootRef.current) {
      focusFirstIn(rootRef.current)
    }
    return () => {
      mountedRef.current = false
      if (restoreFocus) focusElement(saved)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pendingRef = useRef(false)
  const check = useCallback(() => {
    const root = rootRef.current
    if (!root || pendingRef.current) return
    pendingRef.current = true
    // Defer so the focus controller has settled on the new focused element.
    requestAnimationFrame(() => {
      pendingRef.current = false
      if (!mountedRef.current) return
      const focused = getFocusedElement()
      if (focused) {
        if (isWithin(root, focused)) lastRef.current = focused
        else focusFirstIn(root)
        return
      }
      // With nothing focused, Enter reaches nothing, and the next Tab starts at the
      // top of the panel, behind the overlay.
      if (isWithin(root, lastRef.current)) focusElement(lastRef.current)
      if (!getFocusedElement()) focusFirstIn(root)
    })
  }, [])

  return (
    <View
      ref={rootRef}
      className={className}
      onFocusOut={trap ? check : undefined}
      onKeyDown={trap ? check : undefined}
      onNavigationMove={trap ? check : undefined}
    >
      {children}
    </View>
  )
}
