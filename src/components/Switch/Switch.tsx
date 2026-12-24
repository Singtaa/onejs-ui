import type { ElementRef } from "../../utils/elementRef"
import { Toggle, View, type ToggleProps as OjsToggleProps } from "onejs-react"
import { cx } from "../../utils/cx"
import { useControllableState } from "../../foundation/state"
import { useArt } from "../../kit/art"
import { Toggle as KitToggle } from "../../kit/parts/Controls"
import { Say } from "../../kit/parts/Say"
import styles from "./Switch.module.uss"

export interface SwitchProps extends Omit<OjsToggleProps, "text" | "onChange"> {
  /** The underlying UI Toolkit element, for measuring or anchoring an overlay to it. */
  ref?: ElementRef<"Toggle">
  /** Label rendered to the left of the switch. */
  label?: string
  /** Called with the new on/off state. */
  onChange?: (checked: boolean) => void
}

/**
 * Switch on the native UI Toolkit Toggle. The toggle's input area is restyled as
 * a track and its checkmark as a knob that slides on `:checked`. Controlled via
 * `value` + `onChange`.
 */
export function Switch(props: SwitchProps) {
  return useArt().has("switch") ? <ArtSwitch {...props} /> : <FlatSwitch {...props} />
}

function ArtSwitch({ value, onChange, label, disabled, style }: SwitchProps) {
  const [on, setOn] = useControllableState({ value, defaultValue: false, onChange })
  const toggle = <KitToggle value={on} onChange={setOn} disabled={disabled} />
  return <View style={{ flexDirection: "row", alignItems: "center", ...style }}>{label ? <Say style={{ marginRight: 12 }}>{label}</Say> : null}{toggle}</View>
}

function FlatSwitch({ onChange, className, ...rest }: SwitchProps) {
  return (
    <Toggle
      className={cx(styles.switch, className)}
      onChange={onChange ? (e) => onChange(e.value) : undefined}
      {...rest}
    />
  )
}
