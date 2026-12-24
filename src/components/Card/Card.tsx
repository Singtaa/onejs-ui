import type { ElementRef } from "../../utils/elementRef"
import { View, type ViewProps } from "onejs-react"
import { cx } from "../../utils/cx"
import { useSurface } from "../../kit/art"
import styles from "./Card.module.uss"

export type CardVariant = "surface" | "raised"

export interface CardProps extends ViewProps {
  /** The underlying UI Toolkit element, for measuring or anchoring an overlay to it. */
  ref?: ElementRef<"View">
  /** Surface elevation. Defaults to `surface`. */
  variant?: CardVariant
}

/** Themed surface container: background, border, radius, and padding from tokens. */
export function Card({ variant = "surface", className, style, children, ...rest }: CardProps) {
  const surface = useSurface("panel")
  return (
    <View
      className={cx(styles.card, variant === "raised" && styles.raised, className)}
      style={surface.style ? { ...surface.style, ...style } : style}
      {...rest}
    >
      {surface.art}
      {children}
    </View>
  )
}
