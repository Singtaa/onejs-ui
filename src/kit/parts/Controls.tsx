import { useRef, useState, type ReactNode } from "react"
import { TextField, View, type NavigationEventData, type PointerEventData, type TextFieldProps, type ViewStyle } from "onejs-react"
import { cx } from "../../utils/cx"
import type { ElementRef } from "../../utils/elementRef"
import { Art, FocusRing, HOST_CLASS, INNER_CLASS, padOf, PRESSED_CLASS, useArt } from "../art"
import { usePointerDrag } from "../drag"
import { Icon } from "../icons"
import { KitButton } from "./KitButton"
import { Press } from "./Press"
import { Say } from "./Say"
import { stepTo } from "./step"
import styles from "./controls.module.uss"

/**
 * Left and right change the value of a control that has the focus; up and down go on to the next one.
 * The move is marked as used and still goes up to the root: the focus ring comes back there after the mouse was used,
 * and a gamepad's stick sends nothing else to bring it.
 */
const sideways = (go: (way: 1 | -1) => void) => (e: NavigationEventData) => {
    if (e.defaultPrevented || e.direction !== "left" && e.direction !== "right") return
    e.preventDefault()
    go(e.direction === "right" ? 1 : -1)
}

interface CheckProps {
    value: boolean
    onChange?: (value: boolean) => void
    label?: string
    disabled?: boolean
    style?: ViewStyle
}

/** A tick box, with its words. The words can be pressed too. */
export function Check({ value, onChange, label, disabled, style }: CheckProps) {
    const art = useArt()
    const side = art.metrics.check
    return (
        <Labelled label={label} disabled={disabled} onClick={() => onChange?.(!value)} style={style}>
            <Press art={value ? "checkboxOn" : "checkbox"} disabled={disabled} onClick={() => onChange?.(!value)} style={{ width: side, height: side }}>
                {value && !art.has("checkboxOn") ? <Icon name="check" size={side * 0.8} tone="onSelected" /> : null}
            </Press>
        </Labelled>
    )
}

/** On or off, as a switch. */
export function Toggle({ value, onChange, label, disabled, style }: CheckProps) {
    const art = useArt()
    const { switchWidth: width, switchHeight: height } = art.metrics
    return (
        <Labelled label={label} disabled={disabled} onClick={() => onChange?.(!value)} style={style}>
            <Press art={value ? "switchOn" : "switch"} still disabled={disabled} round={height / 2} ring={art.has("switch") ? art.metrics.ringRadius : undefined} onClick={() => onChange?.(!value)} style={{ width, height }}>
                <View pickingMode="Ignore" className={styles.knob} style={{ width: height - 8, height: height - 8, left: value ? width - height + 4 : 4, top: 4 }}><Art name="knob" round={height / 2 - 4} /></View>
            </Press>
        </Labelled>
    )
}

export interface PickProps<T extends string> {
    /** None is chosen while it is undefined. */
    value: T | undefined
    options: readonly { value: T; label: string; disabled?: boolean }[]
    onChange: (value: T) => void
    row?: boolean
    /** Draw them as buttons side by side, the chosen one filled in, in place of round boxes with words. */
    buttons?: boolean
    disabled?: boolean
    style?: ViewStyle
}

/** One of a few, all in sight. */
export function Pick<T extends string>({ value, options, onChange, row = false, buttons = false, disabled, style }: PickProps<T>) {
    const art = useArt()
    if (buttons) return (
        <View style={{ flexDirection: "row", flexShrink: 0, ...style }}>
            {options.map((option, i) => {
                const chosen = option.value === value
                const off = disabled || option.disabled
                return (
                    <Press key={option.value} art="iconButton" selected={chosen} disabled={off} onClick={() => { if (!chosen) onChange(option.value) }} style={{ height: art.metrics.buttonMd, flexGrow: 1, flexBasis: 0, paddingLeft: 14, paddingRight: 14, marginLeft: i === 0 ? 0 : 10 }}>
                        <Say as="button" tone={off ? "muted" : chosen ? "onSelected" : "onButton"}>{option.label}</Say>
                    </Press>
                )
            })}
        </View>
    )
    const side = art.metrics.check
    return (
        <View style={{ flexDirection: row ? "row" : "column", ...style }}>
            {options.map((option, i) => (
                <Labelled key={option.value} label={option.label} disabled={disabled || option.disabled} onClick={() => onChange(option.value)} style={i === 0 ? undefined : row ? { marginLeft: 24 } : { marginTop: 10 }}>
                    <Press art={option.value === value ? "radioOn" : "radio"} disabled={disabled || option.disabled} round={side / 2} onClick={() => onChange(option.value)} style={{ width: side, height: side }}>
                        {option.value === value && !art.has("radioOn") ? <View pickingMode="Ignore" style={{ width: side * 0.36, height: side * 0.36 }}><Art name="knob" round={side * 0.18} /></View> : null}
                    </Press>
                </Labelled>
            ))}
        </View>
    )
}

function Labelled({ label, disabled, onClick, style, children }: { label?: string; disabled?: boolean; onClick: () => void; style?: ViewStyle; children: ReactNode }) {
    return (
        <View style={{ flexDirection: "row", alignItems: "center", flexShrink: 0, ...(label ? { alignSelf: "flex-start" } : null), ...style }}>
            {children}
            {label ? <View onClick={disabled ? undefined : (_e: PointerEventData) => onClick()} style={{ paddingLeft: 12, paddingTop: 4, paddingBottom: 4 }}><Say tone={disabled ? "muted" : undefined}>{label}</Say></View> : null}
        </View>
    )
}

export interface RangeProps {
    value: number
    min?: number
    max?: number
    step?: number
    onChange?: (value: number) => void
    disabled?: boolean
    width?: number
    style?: ViewStyle
}

/** A number on a rail. Drag it, press the rail, or use left and right. */
export function Range({ value, min = 0, max = 100, step = 1, onChange, disabled = false, width = 240, style }: RangeProps) {
    const { metrics: { thumb, rail } } = useArt()
    const box = useRef<any>(null)
    const part = max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0
    const run = width - thumb
    const set = (next: number) => { const to = stepTo(next, min, max, step); if (to !== value) onChange?.(to) }
    const fromPointer = (e: PointerEventData) => {
        const bound = box.current?.worldBound
        if (bound && bound.width > 0) set(min + ((e.x - bound.x) / bound.width * width - thumb / 2) / run * (max - min))
    }
    const [held, setHeld] = useState(false)
    const letGo = () => setHeld(false)
    const drag = usePointerDrag(box, { onMove: (_dx, _dy, e) => fromPointer(e), onEnd: letGo, onLost: letGo })
    return (
        <View
            ref={box}
            focusable={!disabled}
            className={cx(HOST_CLASS, held && !disabled ? PRESSED_CLASS : undefined)}
            {...(disabled ? null : drag)}
            onPointerDown={disabled ? undefined : (e) => { if (e.button !== 0) return; setHeld(true); drag.onPointerDown(e); fromPointer(e) }}
            onNavigationMove={disabled ? undefined : sideways((way) => set(value + way * Math.max(step, (max - min) / 20)))}
            style={{ width, height: Math.max(thumb, 28), justifyContent: "center", flexShrink: 0, ...style }}
        >
            <View pickingMode="Ignore" style={{ height: rail, opacity: disabled ? 0.5 : 1 }}>
                <Art name="rail" round={rail / 2} />
                <View pickingMode="Ignore" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: thumb / 2 + run * part }}><Art name="railFill" round={rail / 2} /></View>
            </View>
            <View pickingMode="Ignore" className={INNER_CLASS} style={{ position: "absolute", left: run * part, width: thumb, height: thumb }}><Art name="thumb" disabled={disabled} round={thumb / 2} shades /></View>
            <FocusRing />
        </View>
    )
}

/** Everything a native text field takes goes through to it. */
export interface FieldProps extends Omit<TextFieldProps, "value" | "onChange" | "isPasswordField"> {
    ref?: ElementRef<"TextField">
    value: string
    onChange?: (value: string) => void
    password?: boolean
    /** `"auto"` leaves it to the layout. Default 280. */
    width?: number | "auto"
    style?: ViewStyle
}

/** A line of text to type, or several with `multiline`. */
export function Field({ value, onChange, password, disabled, width = 280, style, className, onFocusIn, onFocusOut, ...rest }: FieldProps) {
    const art = useArt()
    const [focused, setFocused] = useState(false)
    const room = rest.multiline ? { minHeight: art.metrics.buttonMd * 2, paddingTop: 10, paddingBottom: 10 } : { height: art.metrics.buttonMd }
    return (
        <View className={HOST_CLASS} style={{ ...(width === "auto" ? null : { width }), justifyContent: "center", flexShrink: 0, ...padOf(art.piece("field"), 0), ...room, ...style }}>
            <Art name="field" on={focused} disabled={disabled} />
            <TextField
                {...rest}
                value={value}
                isPasswordField={password}
                disabled={disabled}
                onChange={(e) => onChange?.(e.value)}
                onFocusIn={(e) => { setFocused(true); onFocusIn?.(e) }}
                onFocusOut={(e) => { setFocused(false); onFocusOut?.(e) }}
                className={cx(styles.field, value === "" ? styles.empty : undefined, className)}
                style={{ fontSize: 18, ...art.text("body") }}
            />
        </View>
    )
}

export interface ChoiceProps<T extends string> {
    value: T
    options: readonly { value: T; label: string }[]
    onChange: (value: T) => void
    width?: number
    disabled?: boolean
    style?: ViewStyle
}

/** One of several, a step at a time between two arrows. The easy one on a gamepad. */
export function Choice<T extends string>({ value, options, onChange, width = 280, disabled = false, style }: ChoiceProps<T>) {
    const art = useArt()
    const at = options.findIndex((option) => option.value === value)
    const go = (way: number) => onChange(options[(at + way + options.length) % options.length].value)
    const side = art.metrics.buttonSm
    const arrow = (way: 1 | -1) => (
        <Press art="iconButton" focusable={false} disabled={disabled} onClick={() => go(way)} style={{ width: side, height: side }}>
            <Icon name={way > 0 ? "right" : "left"} size={side * 0.5} tone={disabled ? "muted" : "onButton"} />
        </Press>
    )
    return (
        <View
            focusable={!disabled}
            className={cx(HOST_CLASS, styles.choice)}
            onNavigationMove={sideways(go)}
            style={{ width, ...style }}
        >
            {arrow(-1)}
            <View pickingMode="Ignore" style={{ flexGrow: 1, height: side, justifyContent: "center", marginLeft: 6, marginRight: 6 }}>
                <Art name={art.has("field") ? "field" : "inset"} disabled={disabled} />
                <Say align="center" tone={disabled ? "muted" : "onInset"}>{options[at]?.label ?? ""}</Say>
            </View>
            {arrow(1)}
            <FocusRing />
        </View>
    )
}

export interface StepperProps { value: number; min?: number; max?: number; onChange: (value: number) => void; style?: ViewStyle }

/** Room for a Stepper's number. */
const COUNT = 52

/** How many: minus, the number, plus. One stop for the focus: left and right change the number, so a gamepad never stands on a button that has just turned off. */
export function Stepper({ value, min = 0, max = 99, onChange, style }: StepperProps) {
    const { metrics: { buttonSm: side } } = useArt()
    const go = (way: 1 | -1) => { const to = stepTo(value + way, min, max, 1); if (to !== value) onChange(to) }
    const button = (way: 1 | -1) => {
        const off = way > 0 ? value >= max : value <= min
        return (
            <Press art="iconButton" focusable={false} disabled={off} onClick={() => go(way)} style={{ width: side, height: side }}>
                <Icon name={way > 0 ? "plus" : "minus"} size={side * 0.5} tone={off ? "muted" : "onButton"} />
            </Press>
        )
    }
    return (
        <View focusable className={HOST_CLASS} onNavigationMove={sideways(go)} style={{ flexDirection: "row", alignItems: "center", width: side * 2 + COUNT, flexShrink: 0, ...style }}>
            {button(-1)}
            <Say as="number" align="center" style={{ width: COUNT }}>{value}</Say>
            {button(1)}
            <FocusRing />
        </View>
    )
}

/** One setting: its name, a few words on it, and its control at the right. */
export function SettingRow({ label, hint, children, style }: { label: string; hint?: string; children?: ReactNode; style?: ViewStyle }) {
    return (
        <View style={{ flexDirection: "row", alignItems: "center", minHeight: 60, flexShrink: 0, ...style }}>
            <View pickingMode="Ignore" style={{ flexGrow: 1, flexShrink: 1, marginRight: 20 }}>
                <Say>{label}</Say>
                {hint ? <Say as="small" tone="muted" style={{ whiteSpace: "normal" }}>{hint}</Say> : null}
            </View>
            {children}
        </View>
    )
}

/** A key the player can change: press it, then press the new key. */
export function KeyBind({ value, onChange, width = 140 }: { value: string; onChange: (key: string) => void; width?: number }) {
    const [waiting, setWaiting] = useState(false)
    return (
        <View onKeyDown={(e) => { if (waiting && e.key) { e.stopPropagation(); setWaiting(false); if (e.key !== "Escape") onChange(e.key) } }} onFocusOut={() => setWaiting(false)}>
            <KitButton size="sm" selected={waiting} onClick={() => requestAnimationFrame(() => setWaiting(true))} style={{ width }}>{waiting ? "Press a key" : value}</KitButton>
        </View>
    )
}
