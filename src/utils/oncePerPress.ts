let answered = false

/**
 * True for the first part that asks in this frame, and false for the rest. One
 * press of Enter arrives as a key and as a submit, and one of Escape as a key
 * and as a cancel. If the first of the two opens or closes a popup, the focus
 * has moved by the time of the second, which would then answer what had just
 * opened. So a press is answered once on the whole screen, not once a part.
 */
export function oncePerPress(): boolean {
    if (answered) return false
    answered = true
    requestAnimationFrame(() => { answered = false })
    return true
}
