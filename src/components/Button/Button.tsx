import type { ElementRef } from "../../utils/elementRef"
import { useCallback } from "react"
import {
  Button as OjsButton,
  type ButtonProps as OjsButtonProps,
  type KeyEventData,
  type NavigationEventData,
} from "onejs-react"
import { cx } from "../../utils/cx"
import { useActivation } from "../../utils/useActivation"
import { useArt } from "../../kit/art"
import { KitButton, type KitButtonProps } from "../../kit/parts/KitButton"
import styles from "./Button.module.uss"

export type ButtonIntent = "primary" | "secondary" | "ghost" | "danger"
export type ButtonSize = "sm" | "md" | "lg"

export interface ButtonProps extends OjsButtonProps {
  /** The underlying UI Toolkit element, for measuring or anchoring an overlay to it. */
  ref?: ElementRef<"Button">
  /** Visual intent. Defaults to `primary`. */
  intent?: ButtonIntent
  /** Size step. Defaults to `md`. */
  size?: ButtonSize
}

const intentClass: Record<ButtonIntent, string | undefined> = {
  primary: undefined,
  secondary: styles.secondary,
  ghost: styles.ghost,
  danger: styles.danger,
}

const sizeClass: Record<ButtonSize, string | undefined> = {
  sm: styles.sm,
  md: undefined,
  lg: styles.lg,
}

/**
 * Themed button on the native UI Toolkit Button, which (unlike a raw View) is a
 * proper navigation/pointer focus target, so the focus ring follows keyboard,
 * gamepad, and pointer focus. The default theme's button-state rules were lowered
 * to single-class specificity so these token-driven rules win.
 *
 * A theme with its own button art draws it as the kit's `KitButton`; `ghost`,
 * which is words alone, stays as it is.
 *
 * Activation: pointer `onClick`, plus `NavigationSubmit` (Enter and gamepad South)
 * and Space/Enter keydown all invoke `onClick`.
 */
export function Button(props: ButtonProps) {
  const { intent = "primary", text, children, ref, ...rest } = props
  const art = useArt()
  if (intent === "ghost" || !art.has("button")) return <FlatButton {...props} />
  return <KitButton {...rest} ref={ref as KitButtonProps["ref"]} intent={intent}>{children ?? text}</KitButton>
}

function FlatButton({
  intent = "primary",
  size = "md",
  className,
  onClick,
  onKeyDown,
  onNavigationSubmit,
  disabled,
  ...rest
}: ButtonProps) {
  const keys = useActivation(onClick, disabled)

  const handleNavigationSubmit = useCallback(
    (e: NavigationEventData) => {
      keys.onNavigationSubmit(e)
      onNavigationSubmit?.(e)
    },
    [keys, onNavigationSubmit]
  )

  const handleKeyDown = useCallback(
    (e: KeyEventData) => {
      keys.onKeyDown(e)
      onKeyDown?.(e)
    },
    [keys, onKeyDown]
  )

  return (
    <OjsButton
      className={cx(styles.button, intentClass[intent], sizeClass[size], className)}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      onNavigationSubmit={handleNavigationSubmit}
      disabled={disabled}
      {...rest}
    />
  )
}
