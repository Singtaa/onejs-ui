import { useCallback, useMemo } from "react"
import type { KeyEventData, NavigationEventData, PointerEventData } from "onejs-react"
import { oncePerPress } from "./oncePerPress"
import { synthesizedClick } from "./synthesizedClick"

/**
 * Enter, Space and gamepad South on a focused part, as a click. Guards against
 * one press arriving as both a NavigationSubmit and a KeyDown.
 */
export function useActivation(onClick: ((e: PointerEventData) => void) | undefined, disabled: boolean | undefined) {
    const activate = useCallback(() => {
        if (disabled || !onClick || !oncePerPress()) return
        onClick(synthesizedClick())
    }, [onClick, disabled])
    const onNavigationSubmit = useCallback((_e: NavigationEventData) => activate(), [activate])
    const onKeyDown = useCallback((e: KeyEventData) => {
        if (e.key === "Space" || e.key === "Return" || e.key === "KeypadEnter") activate()
    }, [activate])
    return useMemo(() => ({ onNavigationSubmit, onKeyDown }), [onNavigationSubmit, onKeyDown])
}
