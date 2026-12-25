import { useState, type ReactNode } from "react"
import type { ElementRef } from "../../utils/elementRef"
import { View, type KeyEventData, type NavigationEventData, type PointerEventData, type ViewProps } from "onejs-react"
import { cx } from "../../utils/cx"
import { useActivation } from "../../utils/useActivation"
import { Art, FocusRing, Glint, HOST_CLASS, PRESSED_CLASS, useArt, type PieceName } from "../art"
import styles from "./Press.module.uss"

export interface PressProps extends Omit<ViewProps, "ref" | "onClick"> {
    ref?: ElementRef<"View">
    /** The piece it is drawn with. */
    art: PieceName
    selected?: boolean
    disabled?: boolean
    onClick?: (e: PointerEventData) => void
    /** Hold still when hovered or pressed: for a part inside a row or a frame. */
    still?: boolean
    /** Corner radius of the ring, and of the part itself when it is drawn flat. */
    round?: number
    /** Corner radius of the ring alone, when the part's art has other corners than `round`. */
    ring?: number
    children?: ReactNode
}

/**
 * Anything a player can press: it draws one piece in all its states, answers
 * mouse, touch, Enter, Space and gamepad South, and shows the focus ring.
 */
export function Press({
    ref, art: name, selected = false, disabled = false, onClick, still = false, round, ring = round === undefined ? undefined : round + 4,
    className, style, children, onPointerEnter, onPointerLeave, onPointerDown, onPointerUp, onKeyDown, onNavigationSubmit, ...rest
}: PressProps) {
    const { motion } = useArt()
    const [over, setOver] = useState(false)
    const [down, setDown] = useState(false)
    const [glints, setGlints] = useState(0)
    const keys = useActivation(onClick, disabled)
    const held = down && over && !disabled
    const size = still || disabled ? 1 : held ? motion.down : over ? motion.over : 1
    return (
        <View
            ref={ref}
            focusable={!disabled}
            className={cx(styles.press, HOST_CLASS, held ? PRESSED_CLASS : undefined, className)}
            style={{ scale: size, translate: [0, held && !still ? motion.sink : 0], ...style }}
            onClick={disabled ? undefined : onClick}
            onPointerEnter={(e) => { setOver(true); if (name === "buttonPrimary" && !disabled) setGlints((n) => n + 1); onPointerEnter?.(e) }}
            onPointerLeave={(e) => { setOver(false); setDown(false); onPointerLeave?.(e) }}
            onPointerDown={(e) => { if (e.button === 0) setDown(true); onPointerDown?.(e) }}
            onPointerUp={(e) => { setDown(false); onPointerUp?.(e) }}
            onKeyDown={(e: KeyEventData) => { keys.onKeyDown(e); onKeyDown?.(e) }}
            onNavigationSubmit={(e: NavigationEventData) => { keys.onNavigationSubmit(e); onNavigationSubmit?.(e) }}
            {...rest}
        >
            <Art name={name} on={selected} disabled={disabled} round={round} shades />
            {name === "buttonPrimary" ? <Glint play={glints} /> : null}
            {children}
            <FocusRing radius={ring} />
        </View>
    )
}
