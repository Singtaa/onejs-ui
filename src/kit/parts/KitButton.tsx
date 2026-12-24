import type { ReactNode } from "react"
import type { PointerEventData, ViewStyle } from "onejs-react"
import type { ElementRef } from "../../utils/elementRef"
import { padOf, sides, useArt } from "../art"
import { Icon, type IconName } from "../icons"
import { Press } from "./Press"
import { Say } from "./Say"

export interface KitButtonProps {
    ref?: ElementRef<"View">
    intent?: "primary" | "secondary" | "danger"
    size?: "sm" | "md" | "lg"
    icon?: IconName
    disabled?: boolean
    selected?: boolean
    onClick?: (e: PointerEventData) => void
    className?: string
    style?: ViewStyle
    /** Words are set in the theme's button lettering; anything else goes in as it is. */
    children?: ReactNode
}

const PIECE = { primary: "buttonPrimary", secondary: "button", danger: "buttonDanger" } as const
const TONE = { primary: "onPrimary", secondary: "onButton", danger: "onDanger" } as const

/** A button in the theme's art. */
export function KitButton({ ref, intent = "secondary", size = "md", icon, children, style, ...rest }: KitButtonProps) {
    const art = useArt()
    const height = art.metrics[size === "sm" ? "buttonSm" : size === "lg" ? "buttonLg" : "buttonMd"]
    const tone = rest.disabled ? "muted" : TONE[intent]
    const pad = art.piece(PIECE[intent])?.pad
    // Small and large buttons follow a theme with larger words, and never go below the kit's own sizes.
    const own = art.text("button")?.fontSize
    const lettering = typeof own === "number" ? own : 0
    const fontSize = size === "sm" ? Math.max(16, Math.round(lettering * 0.75)) : size === "lg" ? Math.max(24, Math.round(lettering * 1.1)) : undefined
    const words = typeof children === "string" || typeof children === "number" || Array.isArray(children) && children.every((c) => typeof c !== "object")
    return (
        <Press ref={ref} art={PIECE[intent]} {...rest} style={{ height, minWidth: height, ...padOf(undefined, 0), paddingLeft: sides(pad ?? 20)[3], paddingRight: sides(pad ?? 20)[1], ...style }}>
            {icon ? <Icon name={icon} size={height * 0.46} tone={tone} style={children ? { marginRight: 8 } : undefined} /> : null}
            {words ? <Say as="button" tone={tone} style={fontSize === undefined ? undefined : { fontSize }}>{children}</Say> : children}
        </Press>
    )
}

export interface IconButtonProps {
    ref?: ElementRef<"View">
    icon: IconName
    size?: number
    selected?: boolean
    disabled?: boolean
    onClick?: (e: PointerEventData) => void
    style?: ViewStyle
}

/** A square button with one sign on it. */
export function IconButton({ ref, icon, size = 44, selected, disabled, onClick, style }: IconButtonProps) {
    return (
        <Press ref={ref} art="iconButton" selected={selected} disabled={disabled} onClick={onClick} style={{ width: size, height: size, ...style }}>
            <Icon name={icon} size={size * 0.52} tone={disabled ? "muted" : selected ? "onSelected" : "onButton"} />
        </Press>
    )
}
