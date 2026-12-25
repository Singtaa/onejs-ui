# The plain components

For tools and menus with no game art. A game's screen uses [the kit](kit.md).

Written from the source by `scripts/api.mjs`: change the source, not this page. `(and X)` after a name says it takes all of `X` too.

## Components

```ts
// Applies a theme to the panel and exposes it via `useTheme()`. The visual theming happens through USS variables (see `applyTheme`), so the provider does not need to re-render the tree to restyle it. The context only carries the live token values (for the inline/dynamic long tail) and the `setTheme` swapper.
<ThemeProvider>
    theme?: ThemeTokens | string  // The theme: a `ThemeTokens` object or a registered theme name. Defaults to `darkTheme`. Changing it switches the theme, as `setTheme()` from `useTheme()` does; pass a stable object (a constant or a memoised value), since a new object on every render re-applies the theme each time.
    children?: ReactNode

// Themed button on the native UI Toolkit Button, which (unlike a raw View) is a proper navigation/pointer focus target, so the focus ring follows keyboard, gamepad, and pointer focus. The default theme's button-state rules were lowered to single-class specificity so these token-driven rules win. A theme with its own button art draws it as the kit's `KitButton`; `ghost`, which is words alone, stays as it is. Activation: pointer `onClick`, plus `NavigationSubmit` (Enter and gamepad South) and Space/Enter keydown all invoke `onClick`.
<Button> (and OjsButtonProps)
    ref?: ElementRef<"Button">  // The underlying UI Toolkit element, for measuring or anchoring an overlay to it.
    intent?: ButtonIntent  // Visual intent. Defaults to `primary`.
    size?: ButtonSize  // Size step. Defaults to `md`.

// Themed surface container: background, border, radius, and padding from tokens.
<Card> (and ViewProps)
    ref?: ElementRef<"View">  // The underlying UI Toolkit element, for measuring or anchoring an overlay to it.
    variant?: CardVariant  // Surface elevation. Defaults to `surface`.

// Themed text. Reads color + size from theme tokens via USS classes.
<Text> (and OjsTextProps)
    ref?: ElementRef<"Text">  // The underlying UI Toolkit element, for measuring or anchoring an overlay to it.
    size?: TextSize  // Type scale step. Defaults to `md`.
    tone?: TextTone  // Foreground tone. Defaults to `default`.

// Bold themed heading text.
<Heading> (and OjsTextProps)
    ref?: ElementRef<"Text">  // The underlying UI Toolkit element, for measuring or anchoring an overlay to it.
    level?: HeadingLevel  // Heading level (controls size). Default 2.

// Flex container with a `gap`. UI Toolkit has no `gap` property, so spacing is inserted as zero-content spacer elements between children. (Spacers, rather than a margin cloned onto each child, so `gap` works for ANY child, including custom components that don't forward `style`. Note: this adds N-1 elements; for very large lists prefer explicit margins or a virtualized list.)
<Stack> (and ViewProps)
    ref?: ElementRef<"View">  // The underlying UI Toolkit element, for measuring or anchoring an overlay to it.
    direction?: StackDirection  // Main-axis direction. Default "column".
    gap?: number  // Spacing between children, in px (applied as margin since UI Toolkit has no `gap`). Default 0.
    align?: StackAlign  // Cross-axis alignment.
    justify?: StackJustify  // Main-axis distribution.
    wrap?: boolean  // Allow wrapping. Default false.

// A 1px separator line in the theme's border color.
<Divider> (and ViewProps)
    ref?: ElementRef<"View">  // The underlying UI Toolkit element, for measuring or anchoring an overlay to it.
    orientation?: "horizontal" | "vertical"  // Line orientation. Default "horizontal".

// Flexible (or fixed) empty space inside a Stack/flex container.
<Spacer>
    size?: number  // Fixed size in px. When omitted, the spacer flexes to fill available space.

// Small pill label for statuses, counts, and tags.
<Badge> (and ViewProps)
    ref?: ElementRef<"View">  // The underlying UI Toolkit element, for measuring or anchoring an overlay to it.
    intent?: StatusIntent  // Status color, shared with Toast. Default "neutral".

// Checkbox on the native UI Toolkit Toggle (a proper nav/pointer focus target), restyled with theme tokens. Controlled via `value` + `onChange`.
<Checkbox> (and Omit<OjsToggleProps, "text" | "label" | "onChange">)
    ref?: ElementRef<"Toggle">  // The underlying UI Toolkit element, for measuring or anchoring an overlay to it.
    label?: string  // Label shown to the right of the box.
    onChange?: (checked: boolean) => void  // Called with the new checked state.

// Switch on the native UI Toolkit Toggle. The toggle's input area is restyled as a track and its checkmark as a knob that slides on `:checked`. Controlled via `value` + `onChange`.
<Switch> (and Omit<OjsToggleProps, "text" | "onChange">)
    ref?: ElementRef<"Toggle">  // The underlying UI Toolkit element, for measuring or anchoring an overlay to it.
    label?: string  // Label rendered to the left of the switch.
    onChange?: (checked: boolean) => void  // Called with the new on/off state.

// Text input on the native UI Toolkit TextField (a proper focus target with full text editing/caret/IME), restyled with theme tokens. Controlled via `value` + `onChange`. Supports `multiline`, `password`, `maxLength`, etc. from TextField.
<Input> (and Omit<OjsTextFieldProps, "onChange">)
    ref?: ElementRef<"TextField">  // The underlying UI Toolkit element, for measuring or anchoring an overlay to it.
    onChange?: (value: string) => void  // Called with the new text value.

// Slider on the native UI Toolkit Slider (a proper focus target with pointer drag + keyboard/gamepad nudge), restyled with theme tokens. Controlled via `value` + `onChange`; set the range with `lowValue` / `highValue`.
<Slider> (and Omit<OjsSliderProps, "onChange">)
    ref?: ElementRef<"Slider">  // The underlying UI Toolkit element, for measuring or anchoring an overlay to it.
    onChange?: (value: number) => void  // Called with the new value.

// Radio group on the native UI Toolkit RadioButtonGroup (a proper focus target), restyled with theme tokens. Give it `options` and a string `value` with `onChange(value)`, the same shape as Select, or leave `value` out and let it own the selection from `defaultValue`. The older `choices` with a numeric index still works and is deprecated. Keyboard focus ring: driven by the native `:focus` pseudo-state in the USS (`.radioGroup.focus-ring .unity-radio-button:focus`), since UI Toolkit drives intra-group navigation internally and surfaces no JS events for it (a JS class-toggled ring would have no clearing event and stick). The ENTRY radio is handled by the focus-visible manager, which calls `radio.Focus()` on the landing radio so it becomes a real focus leaf with native `:focus` (see promoteRadioGroupEntry in focusVisible.ts). That routes through the genuine focus path, so it rings on entry and self-clears on exit without a stuck class: no core change (Singtaa/OneJS#109) required.
<RadioGroup>
    options?: RadioOption[]  // The choices, in display order.
    value?: string  // The selected option's value (controlled). Omit it and the group owns its selection. Selected index, or -1 for none.
    defaultValue?: string  // The initially selected option's value when uncontrolled.
    onChange?: (value: string) => void  // Called with the chosen option's value. Called with the newly selected index.
    choices?: never
    name?: string  // VisualElement.name, for UQuery lookup (parity with the other controls).
    disabled?: boolean  // Disables the whole group. To disable one choice, set `disabled` on its option.
    className?: string

// Select built on the Overlay foundation: a focusable native-Button trigger plus a portaled, anchored menu that flips/shifts and dismisses on outside-press or Escape. Keyboard: opening the menu puts focus on it and closing returns focus to the trigger, both via FocusScope. Up/Down move the highlight and wrap, Home/End jump to the ends, Enter/Space/gamepad-South choose, Escape closes. Disabled options are stepped over rather than highlighted. The highlight is a class rather than real focus; see useMenuNavigation for why. FocusScope's focus trap works from OneJS 3.4.8: it listens for `onFocusOut`, and that is the release where the bridge began sending `focusout` (Singtaa/OneJS#123). There, focus that lands outside the open menu is pulled back inside on the next frame. On earlier OneJS the trap never fires. Autofocus and focus restoration work on every version, since neither depends on a focus event arriving.
<Select>
    value?: string  // Selected option value.
    options: SelectOption[]  // The options to choose from.
    onChange?: (value: string, event: PointerEventData) => void  // Called with the chosen option's value, and the click that chose it. A choice made from the keyboard or a gamepad passes a synthesised click with `pointerId: -1`, the same shape Button hands its `onClick`.
    placeholder?: string  // Text shown when nothing is selected. Default "Select…".
    disabled?: boolean
    open?: boolean  // Controlled open state of the menu. Omit it and the Select owns its open state.
    defaultOpen?: boolean  // Initial open state of the menu when uncontrolled. Default false.
    onOpenChange?: (open: boolean) => void  // Called with the requested open state: the trigger toggles; choosing or a dismissal closes.

// Anchored floating panel on the Overlay foundation: a click-toggled trigger plus a portaled panel that flips/shifts to stay on-screen and dismisses on outside-press or Escape. Works controlled (`open`/`onOpenChange`) or not.
<Popover>
    trigger: ReactNode  // The element that toggles the popover when clicked.
    children?: ReactNode
    placement?: OverlayPlacement  // Preferred placement relative to the trigger. Default "bottom".
    open?: boolean  // Controlled open state. Omit it and the popover owns its open state.
    defaultOpen?: boolean  // Initial open state when uncontrolled. Default false.
    onOpenChange?: (open: boolean) => void  // Called with the requested open state: the trigger toggles, a dismissal closes.
    className?: string  // Class applied to the floating panel.

// Centered modal dialog: a dimmed scrim, a scale-fading panel, focus trapped via FocusScope, and dismissal on Escape / backdrop press. The scrim centers the panel and `useDismiss` target-checks the panel ref, so presses inside the panel never close it.
<Dialog>
    open?: boolean  // Controlled open state. Omit it and the dialog owns its open state.
    defaultOpen?: boolean  // Initial open state when uncontrolled. Default false.
    onOpenChange?: (open: boolean) => void  // Called with `false` when the dialog asks to close (Escape or a backdrop press).
    onClose?: () => void
    title?: string  // Optional heading rendered at the top of the panel.
    children?: ReactNode
    dismissOnEscape?: boolean  // Close on Escape. Default true.
    dismissOnScrimClick?: boolean  // Close on a press outside the panel (the backdrop). Default true.
    className?: string  // Class applied to the panel.

// Action menu on the Overlay foundation: a click-toggled trigger and a portaled, anchored list of MenuItems that dismisses on select, outside-press, or Escape. Keyboard: opening the menu puts focus on it and closing returns focus to the trigger, both via FocusScope. Up/Down move the highlight and wrap, Home/End jump to the ends, Enter/Space/gamepad-South choose, Escape closes. Disabled items are stepped over rather than highlighted. FocusScope's focus trap holds focus in the open menu from OneJS 3.4.8, the release where the bridge began sending the `focusout` it listens for (Singtaa/OneJS#123); on earlier OneJS it never fires. Rows are discovered by registration rather than by counting children, because `children` is arbitrary: MenuSeparators are not rows, and a caller is free to wrap items or render them from a map. Each MenuItem registers itself on mount, so registration order is render order and a separator simply never appears in the list. Known limitation: keyboard order is registration order, which is mount order. An item mounted into the middle of an already-open menu therefore arrows last while it draws in the middle. Static menus, and menus whose items all mount together, are unaffected. Resolving it properly means asking UI Toolkit for each row's sibling index, which is a bridge crossing per row that nothing in this package can currently test; it is left undone rather than done blind.
<DropdownMenu>
    trigger: ReactNode  // Element that toggles the menu when clicked.
    children?: ReactNode  // MenuItem / MenuSeparator children.
    placement?: OverlayPlacement  // Preferred placement relative to the trigger. Default "bottom-start".
    open?: boolean  // Controlled open state. Omit it and the menu owns its open state.
    defaultOpen?: boolean  // Initial open state when uncontrolled. Default false.
    onOpenChange?: (open: boolean) => void  // Called with the requested open state: the trigger toggles; choosing an item or a dismissal closes.
    className?: string

// A selectable row inside a DropdownMenu. Closes the menu on select.
<MenuItem>
    children?: ReactNode
    onSelect?: (event: PointerEventData) => void  // Called when the item is chosen; the menu closes afterward. Receives the click that chose it, so a choice made from the keyboard or a gamepad arrives as a synthesised click with `pointerId: -1`.
    disabled?: boolean
    intent?: MenuItemIntent  // `"danger"` marks a destructive action with danger-colored text. Default `"neutral"`.
    danger?: boolean

// A thin divider between groups of MenuItems.
<MenuSeparator />

// Edge-anchored sliding panel with a dimming scrim, on the overlay foundation. Slides in from `side` via a `translate` transition, traps focus (FocusScope), and dismisses on Escape / backdrop press.
<Drawer>
    open?: boolean  // Controlled open state. Omit it and the drawer owns its open state.
    defaultOpen?: boolean  // Initial open state when uncontrolled. Default false.
    onOpenChange?: (open: boolean) => void  // Called with `false` when the drawer asks to close (Escape or a backdrop press).
    onClose?: () => void
    side?: DrawerSide  // Edge the drawer slides in from. Default "right".
    title?: string
    children?: ReactNode
    dismissOnEscape?: boolean  // Default true.
    dismissOnScrimClick?: boolean  // Close on a press outside the panel (the backdrop). Default true.
    className?: string

// Hosts the toast queue and viewport. Wrap your app once, then call `useToast()` from anywhere to push a transient notification. Toasts fade in, stack, and auto-dismiss; the viewport ignores pointer input so only the toasts are interactive.
<ToastProvider>
    children?: ReactNode
    placement?: ToastPlacement  // Corner the toast stack anchors to. Default "bottom-right".

// Hover tooltip on the Overlay foundation. Shows on pointer enter, hides on leave; no Escape or outside press dismissal, since hover drives it. Pass `open` to show it from elsewhere, such as while its control has focus.
<Tooltip>
    label: string  // Text shown in the tooltip.
    children: ReactNode  // The element the tooltip describes.
    placement?: OverlayPlacement  // Preferred placement relative to the child. Default "top".
    open?: boolean  // Controlled visibility. Omit it and the tooltip shows while the pointer is over the child.
    defaultOpen?: boolean  // Initial visibility when uncontrolled. Default false.
    onOpenChange?: (open: boolean) => void  // Called with `true` when the pointer enters the child and `false` when it leaves.
```

## Hooks and helpers

```ts
useTheme(): ThemeContextValue

// Default dark theme. Flat, minimal, surface-contrast based (USS has no box-shadow).
darkTheme: ThemeTokens

// Default light theme. Same scales as dark; swap with `setTheme(lightTheme)`.
lightTheme: ThemeTokens

// Horizontal Stack.
HStack(props: Omit<StackProps, "direction">): import("/Users/saitang/Projects/OneJS/OneJSv3Container_004/JSModules/onejs-ui/node_modules/@types/react/index").JSX.Element

// Vertical Stack.
VStack(props: Omit<StackProps, "direction">): import("/Users/saitang/Projects/OneJS/OneJSv3Container_004/JSModules/onejs-ui/node_modules/@types/react/index").JSX.Element

// Returns a function to push a toast. Must be used under a ToastProvider.
useToast(): (opts: ToastOptions) => void

// Tiny className combiner. Filters out falsy values and joins with spaces, so conditional classes read cleanly: cx(styles.button, isActive && styles.active, className)
cx(...parts: Array<string | false | null | undefined>): string

// A number with its commas: `1,250`. OneJS's script engine in Unity has no `Intl`, so `toLocaleString` leaves them out there.
thousands(value: number): string

// The click payload a control hands to `onClick` when it was activated from the keyboard or a gamepad rather than by a pointer. Keyboard and gamepad activation has no pointer, so every coordinate is zero, the local ones included: `localX` and `localY` are measured from the element's own box and there is no position to measure. `pointerId: -1` is what marks the activation as synthesised, so a handler that needs to tell them apart reads that rather than inferring it from the zeros, which a real press on the very top left corner would also produce. Shared rather than written out at each call site so that every control activated without a pointer hands its handler the same shape. Button was the first to need it; the menus commit their highlighted row through the same path so a consumer's option handler cannot tell which control synthesised it.
synthesizedClick(): PointerEventData
```

## Types

```ts
type ButtonIntent = "primary" | "secondary" | "ghost" | "danger"

type ButtonSize = "sm" | "md" | "lg"

type CardVariant = "surface" | "raised"

type TextSize = "sm" | "md" | "lg" | "xl"

type TextTone = "default" | "muted" | "subtle"

type HeadingLevel = 1 | 2 | 3

type StackDirection = "row" | "column"

type StackAlign = "start" | "center" | "end" | "stretch"

type StackJustify = "start" | "center" | "end" | "between" | "around"

type BadgeIntent = StatusIntent

// The status vocabulary Badge and Toast share. `neutral` is the plain surface; the rest take the theme color of the same name (`primary`, `success`, `warning`, `danger`, `info`).
type StatusIntent = "neutral" | "primary" | "success" | "warning" | "danger" | "info"

// What a MenuItem can mean: an ordinary action or a destructive one.
type MenuItemIntent = "neutral" | "danger"

// A RadioGroup that speaks option values, like Select.
RadioGroupOptionsProps {
    options: RadioOption[]  // The choices, in display order.
    value?: string  // The selected option's value (controlled). Omit it and the group owns its selection.
    defaultValue?: string  // The initially selected option's value when uncontrolled.
    onChange?: (value: string) => void  // Called with the chosen option's value.
    choices?: never
    name?: string  // VisualElement.name, for UQuery lookup (parity with the other controls).
    disabled?: boolean  // Disables the whole group. To disable one choice, set `disabled` on its option.
    className?: string
}

RadioGroupChoicesProps {
    choices?: string[]
    value?: number  // Selected index, or -1 for none.
    onChange?: (value: number) => void  // Called with the newly selected index.
    options?: never
    defaultValue?: never
    name?: string  // VisualElement.name, for UQuery lookup (parity with the other controls).
    disabled?: boolean  // Disables the whole group. To disable one choice, set `disabled` on its option.
    className?: string
}

// One choice in a RadioGroup, the same shape as a Select option.
RadioOption {
    value: string  // What `value` and `onChange` speak. Unique within the group.
    label: string  // The text drawn beside the radio.
    disabled?: boolean  // Drawn dimmed, cannot be chosen, and navigation steps over it.
}

SelectOption {
    label: string
    value: string
    disabled?: boolean  // Cannot be chosen, and the keyboard steps over it.
}

type DrawerSide = "left" | "right" | "top" | "bottom"

ToastOptions {
    title?: string
    message: string
    intent?: StatusIntent  // Status color of the accent edge, shared with Badge. Default "neutral".
    tone?: ToastTone
    duration?: number  // Auto-dismiss after this many ms. 0 keeps it until dismissed. Default 4000.
}

type ToastTone = "default" | "success" | "warning" | "danger" | "info"

type ToastPlacement = | "top-left" | "top-right" | "top-center" | "bottom-left" | "bottom-right" | "bottom-center"
```
