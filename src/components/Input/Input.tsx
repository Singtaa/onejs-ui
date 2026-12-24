import type { ElementRef } from "../../utils/elementRef"
import { TextField, type TextFieldProps as OjsTextFieldProps } from "onejs-react"
import { cx } from "../../utils/cx"
import { useControllableState } from "../../foundation/state"
import { useArt } from "../../kit/art"
import { Field } from "../../kit/parts/Controls"
import styles from "./Input.module.uss"

export interface InputProps extends Omit<OjsTextFieldProps, "onChange"> {
  /** The underlying UI Toolkit element, for measuring or anchoring an overlay to it. */
  ref?: ElementRef<"TextField">
  /** Called with the new text value. */
  onChange?: (value: string) => void
}

/**
 * Text input on the native UI Toolkit TextField (a proper focus target with full
 * text editing/caret/IME), restyled with theme tokens. Controlled via `value` +
 * `onChange`. Supports `multiline`, `password`, `maxLength`, etc. from TextField.
 */
export function Input(props: InputProps) {
  // A field with a label of its own keeps the native layout, which places it.
  return useArt().has("field") && props.label === undefined ? <ArtInput {...props} /> : <FlatInput {...props} />
}

function ArtInput({ value, onChange, isPasswordField, ...rest }: InputProps) {
  const [text, setText] = useControllableState({ value, defaultValue: "", onChange })
  return <Field {...rest} width="auto" value={text} onChange={setText} password={isPasswordField} />
}

function FlatInput({ onChange, className, ...rest }: InputProps) {
  return (
    <TextField
      className={cx(styles.input, className)}
      onChange={onChange ? (e) => onChange(e.value) : undefined}
      {...rest}
    />
  )
}
