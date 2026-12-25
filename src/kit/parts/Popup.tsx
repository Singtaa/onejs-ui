import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { View } from "onejs-react"
// The file itself, so a cart gets this trap and not its container's older one: scripts/cart-kit.mjs.
import { FocusScope } from "../../foundation/focus/FocusScope"
import { useDismiss } from "../../foundation/overlay"
import { oncePerPress } from "../../utils/oncePerPress"
import { OnTop } from "../screen"
import { KitButton } from "./KitButton"
import { Say } from "./Say"
import { Window } from "./Window"
import styles from "./parts.module.uss"

export interface PopupProps {
    open: boolean
    /** Escape, a gamepad's East button, and a press outside. Leave it out for one that must be answered. */
    onClose?: () => void
    children?: ReactNode
}

/** Something over the whole screen, with the rest dimmed. Focus stays in it until it closes. */
export function Popup({ open, onClose, children }: PopupProps) {
    const box = useRef<any>(null)
    const close = useRef(onClose)
    close.current = onClose
    // Escape comes as a key and as a cancel, a gamepad's button as a cancel alone.
    const leave = useCallback(() => { if (oncePerPress()) close.current?.() }, [])
    useDismiss(box, onClose && leave, { enabled: open, outsidePress: true })
    if (!open) return null
    return (
        <OnTop>
            <View className={styles.scrim} onNavigationCancel={onClose && leave}>
                <FocusScope><View ref={box}>{children}</View></FocusScope>
            </View>
        </OnTop>
    )
}

export interface ConfirmProps {
    open: boolean
    title: string
    /** What happens, in a line or two. */
    text?: string
    yes?: string
    no?: string
    /** Yes throws something away. */
    danger?: boolean
    onYes: () => void
    onNo: () => void
    children?: ReactNode
}

/** Asks before something that matters. The focus starts on No, and goes back to where it was. */
export function Confirm({ open, title, text, yes = "Yes", no = "No", danger = false, onYes, onNo, children }: ConfirmProps) {
    return (
        <Popup open={open} onClose={onNo}>
            <Window title={title} width={480}>
                {text ? <Say as="body" align="center" style={{ marginTop: 8, marginBottom: 8 }}>{text}</Say> : null}
                {children}
                <View style={{ flexDirection: "row", marginTop: 20 }}>
                    <KitButton onClick={onNo} style={{ flexGrow: 1, flexBasis: 0, marginRight: 12 }}>{no}</KitButton>
                    <KitButton intent={danger ? "danger" : "primary"} onClick={onYes} style={{ flexGrow: 1, flexBasis: 0 }}>{yes}</KitButton>
                </View>
            </Window>
        </Popup>
    )
}

export interface MenuEntry { label: string; onClick: () => void; intent?: "primary" | "secondary" | "danger"; disabled?: boolean }

/** A pause or start menu: a window of large buttons. */
export function Menu({ title, entries, width = 380, onClose }: { title?: string; entries: readonly MenuEntry[]; width?: number; onClose?: () => void }) {
    return (
        <Window title={title} width={width} onClose={onClose}>
            {entries.map((entry, i) => (
                <KitButton key={entry.label} size="lg" intent={entry.intent} disabled={entry.disabled} onClick={entry.onClick} style={{ marginTop: i === 0 ? 0 : 10 }}>{entry.label}</KitButton>
            ))}
        </Window>
    )
}

/** Text that appears letter by letter. `finished` is false while it does. */
export function useTyping(text: string, perSecond = 45): { shown: string; finished: boolean; finish: () => void } {
    const [count, setCount] = useState(0)
    useEffect(() => {
        setCount(0)
        // By the clock, so a slow game types as fast as a quick one.
        const start = Date.now()
        const timer = setInterval(() => setCount((n) => { if (n >= text.length) clearInterval(timer); return Math.max(n, Math.floor((Date.now() - start) / 1000 * perSecond)) }), 1000 / perSecond)
        return () => clearInterval(timer)
    }, [text, perSecond])
    return { shown: text.slice(0, count), finished: count >= text.length, finish: () => setCount(text.length) }
}
