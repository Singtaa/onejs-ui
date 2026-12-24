import type { ElementRef } from "../../utils/elementRef"
import { useLayoutEffect, useRef, useState } from "react"
import { View, Slider as OjsSlider, type SliderProps as OjsSliderProps } from "onejs-react"
import { cx } from "../../utils/cx"
import { useControllableState } from "../../foundation/state"
import { useArt } from "../../kit/art"
import { Range } from "../../kit/parts/Controls"
import styles from "./Slider.module.uss"

export interface SliderProps extends Omit<OjsSliderProps, "onChange"> {
  /** The underlying UI Toolkit element, for measuring or anchoring an overlay to it. */
  ref?: ElementRef<"Slider">
  /** Called with the new value. */
  onChange?: (value: number) => void
}

/**
 * Slider on the native UI Toolkit Slider (a proper focus target with pointer drag
 * + keyboard/gamepad nudge), restyled with theme tokens. Controlled via `value` +
 * `onChange`; set the range with `lowValue` / `highValue`.
 */
export function Slider(props: SliderProps) {
  // The kit's rail lies flat, so an upright slider keeps the native one.
  return useArt().has("rail") && props.direction !== "Vertical" ? <ArtSlider {...props} /> : <FlatSlider {...props} />
}

/** As wide as it is given room for, as the native slider is. */
function ArtSlider({ value, lowValue = 0, highValue = 10, onChange, disabled, style }: SliderProps) {
  const [now, setNow] = useControllableState({ value, defaultValue: lowValue, onChange })
  const box = useRef<any>(null)
  const [width, setWidth] = useState(0)
  const measure = () => {
    const next = box.current?.layout?.width
    if (next > 0) setWidth(next)
  }
  useLayoutEffect(measure, [])
  return (
    <View ref={box} onGeometryChanged={measure} style={{ minWidth: 120, minHeight: 28, ...style }}>
      {width > 0 ? <Range value={now} min={lowValue} max={highValue} step={0} width={width} onChange={setNow} disabled={disabled} style={{ position: "absolute", left: 0 }} /> : null}
    </View>
  )
}

function FlatSlider({ onChange, className, ...rest }: SliderProps) {
  return (
    <OjsSlider
      className={cx(styles.slider, className)}
      onChange={onChange ? (e) => onChange(e.value) : undefined}
      {...rest}
    />
  )
}
