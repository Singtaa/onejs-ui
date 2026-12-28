# Focus, overlays and motion

What the components are built on, for a control or an overlay of your own.

Written from the source by `scripts/api.mjs`: change the source, not this page. `(and X)` after a name says it takes all of `X` too.

## Parts

```ts
// Manages focus for an overlay/region: autofocus on open, focus restoration on close, and an optional focus trap. The trap listens for `focusout` bubbling up from descendants; if focus landed outside the scope or on nothing, it returns focus inside on the next frame. This works for both Tab/Next/Previous and spatial arrow/D-pad navigation. Used by Dialog and Drawer. It listens for keys and navigation too, which reach the scope before the panel's root: so focus is back before the focus ring, which looks a frame after the same events there, is drawn on what it had moved to.
<FocusScope>
    autoFocus?: boolean  // Focus the first focusable descendant on mount. Default true.
    restoreFocus?: boolean  // Restore focus to the previously focused element on unmount. Default true.
    trap?: boolean  // Keep focus inside the scope. When focus leaves (keyboard or gamepad, in any direction), it is pulled back to the first focusable inside. When it goes nowhere (a press on something that takes no focus), it returns to the element that had it. Default true.
    className?: string
    children?: ReactNode

// Mounts the global focus-visible manager. Optional convenience: `ThemeProvider` already initializes it, so apps wrapped in a theme need nothing extra. Use this when theming manually.
<FocusManager>
    children?: ReactNode

// Foundation for anchored overlays (popover, dropdown, menu, tooltip). Portals its children into the shared overlay layer, positions them against `anchorRef` with flip/shift, fades them in/out, and wires Escape / outside-press / scrim dismissal. Kept hidden until measured so it never flashes at the top-left.
<Overlay>
    anchorRef: RefObject<any>  // Ref to the element the overlay is positioned against.
    open?: boolean  // Whether the overlay is shown (controlled). Omit it and the overlay owns its open state.
    defaultOpen?: boolean  // Initial open state when uncontrolled. Default false.
    onOpenChange?: (open: boolean) => void  // Called with `false` when the overlay asks to close (scrim or outside press, Escape). A controlled overlay with no listener is not dismissible.
    onDismiss?: () => void
    placement?: OverlayPlacement  // Preferred placement relative to the anchor. Default "bottom".
    offset?: number  // Gap between anchor and overlay, in px. Default 6.
    scrim?: boolean  // Render a dimmed full-screen backdrop behind the overlay (modal). Default false.
    dismissOnOutsidePress?: boolean  // Dismiss on a pointer press outside the overlay. Ignored when `scrim` is set. Default true.
    dismissOnEscape?: boolean  // Dismiss on Escape. Default true.
    children?: ReactNode

// Full-screen dimmed backdrop for modal overlays. Render inside a Portal.
<Scrim> (and ViewProps)

```

## Hooks and helpers

```ts
// Capture the focused element when this runs and restore it on cleanup. Uses a layout effect so the capture happens before any child autofocus moves focus. Intended for overlays: dismissing returns focus to whatever was focused when the overlay opened (typically the trigger). `FocusScope` already does this when `restoreFocus` is set; use this hook directly only for overlays that don't wrap their content in a `FocusScope`.
useFocusReturn(enabled?: boolean): void

// Reactive access to the current input modality. Useful for app-level hints (e.g. showing "press Tab to navigate" only in keyboard modality). ScrollArea asks it whether to follow the focus.
useFocusVisible(): { modality: "pointer" | "keyboard"; }

// Initialize the global focus-visible manager (idempotent). Wires modality + focus tracking on `__root` and toggles `FOCUS_RING_CLASS` imperatively on the focused element: never via React state, which would re-render and blur it. Called automatically by `ThemeProvider`; also exposed for manual setups.
initFocusVisible(): void

// Tear down the manager (listeners + ring). Mainly for hot reload symmetry.
disposeFocusVisible(): void

// Class the manager toggles on the focused element when the input modality is keyboard/gamepad. Component `.module.uss` files match it via `:global(.focus-ring)` (the CSS-module scoper leaves `:global(...)` segments unscoped), so this literal name reaches the compiled selectors verbatim.
FOCUS_RING_CLASS: "focus-ring"

// Scoped class for the reusable focus-ring primitive (see focus.module.uss).
RING_CLASS: string

// The element that currently has focus in the panel, or null.
getFocusedElement(): VisualElement | null

// Focus an element, ignoring nulls and destroyed proxies.
focusElement(el: VisualElement | null | undefined): void

// Focus the first focusable descendant of `root`. Returns true if one was focused.
focusFirstIn(root: any): boolean

// Depth-first search for the first focusable descendant of `root` (excluding `root` itself). A disabled one is passed over: it cannot hold the focus. Crosses the bridge per element, so intended for one-shot use (autofocus on open), not per-frame.
findFirstFocusable(root: any): VisualElement | null

// Whether two element proxies refer to the same underlying VisualElement.
isSameElement(a: any, b: any): boolean

// Whether `el` is `root` or a descendant of it (walks the parent chain).
isWithin(root: any, el: any): boolean

// Keeps an element mounted through its exit transition so enter and exit both animate. Render while `mounted`, and apply open/closed classes from `status`. UI Toolkit has USS transitions but no keyframes, so animation is a transition between a closed state (e.g. opacity 0) and an open state, toggled by class.
usePresence(open: boolean, durationMs?: number): Presence

// Scoped class names for the shared motion presets (fade / scaleFade enter-exit states and transition utilities). Use with `usePresence`.
motion: Record<string, string>

// Positions a floating element relative to an anchor, with flip (to the opposite side on overflow) and shift (to stay within the panel). Returns coordinates in panel space, suitable for `position: absolute; left/top` inside the overlay layer (which covers the panel root). Tracks continuously via requestAnimationFrame so the floating element follows the anchor through layout, scroll, and resize; state only updates when the position actually changes.
useAnchoredPosition(anchorRef: RefObject<any>, floatingRef: RefObject<any>, options?: AnchoredPositionOptions): AnchoredPosition

useDismiss(floatingRef: RefObject<any>, onDismiss: (() => void) | undefined, { enabled, escape, outsidePress, insideRefs }?: DismissOptions): void

// Arrow/Home/End/Enter handling for an open menu, on top of the pure key map in menuKeys. The container is the focus target, not the rows. Rows stay unfocusable Views, so the highlight is a class this hook owns rather than real focus, and UI Toolkit is never asked to move focus between rows. That is deliberate: NavigationMoveEvent's default is to move focus, and before OneJS 3.4.7 the bridge did not mirror `preventDefault()` onto navigation events (Singtaa/OneJS#122), so JS could not stop that default. onejs-ui still runs on those versions, where making the rows focusable would mean competing with a focus move that cannot be cancelled. Keeping one focus target inside a FocusScope also means the trap has somewhere to put focus back, and the arithmetic stays entirely ours. Escape must be handled through `onClose`. The Overlay foundation does dismiss on Escape, but with a listener on `__root`, and onejs-react 0.2.1 and earlier never link the render container or the portal layer into the JS bubble chain, so a key whose target is inside the portaled menu does not reach it there (measured in a panel). Leaving `onClose` off would leave a focusable menu with no Escape on those versions. Where the key does reach `__root`, both paths close the menu, which is harmless.
useMenuNavigation({ open, count, isDisabled, onCommit, onClose, initialIndex, }: MenuNavigationOptions): MenuNavigation

// Resolve a key press against the menu's current state. Escape resolves to `close` even though the Overlay foundation also dismisses on Escape globally. Reporting it here keeps this function a complete account of the key map, which is what the tests read; a caller that already has global dismissal can ignore the action.
resolveMenuKey(key: string, state: MenuKeyState): MenuKeyAction

// The same map for gamepad and spatial navigation, which arrives as `NavigationMoveEvent` with a direction rather than as a key. Left and right are deliberately unhandled: a single-column menu has nowhere to send them, and swallowing them would stop a parent acting on them.
resolveMenuNavigation(direction: string | undefined, state: MenuKeyState): MenuKeyAction
```

## Types

```ts
Presence {
    mounted: boolean  // Whether to render the element. Stays true through the exit transition.
    status: PresenceStatus  // Drives the open/closed transition classes (e.g. motion.fadeOpen / fadeClosed).
}

type PresenceStatus = "open" | "closed"

DismissOptions {
    enabled?: boolean
    escape?: boolean  // Dismiss on Escape. Default true.
    outsidePress?: boolean  // Dismiss on pointer press outside the floating element. Default true.
    insideRefs?: ReadonlyArray<RefObject<any>>  // Elements whose presses are not outside, typically the trigger. A press on it bubbles to the panel root like any other, and counting it as outside would close the overlay just before the trigger's click reopens it.
}

type OverlayPlacement = OverlaySide | `${OverlaySide}-${OverlayAlign}`

type OverlaySide = "top" | "bottom" | "left" | "right"

type OverlayAlign = "start" | "center" | "end"

AnchoredPositionOptions {
    placement?: OverlayPlacement  // Preferred side + alignment, e.g. "bottom", "bottom-start", "right-end". Default "bottom".
    offset?: number  // Gap between the anchor and the floating element, in px. Default 6.
    padding?: number  // Minimum distance kept from the viewport edges, in px. Default 8.
    flip?: boolean  // Flip to the opposite side when the preferred side would overflow. Default true.
    enabled?: boolean  // Track the anchor only while true. Each tracked frame reads the anchor's bounds from C#, so an overlay that is closed should pass false. Default true.
}

AnchoredPosition {
    x: number
    y: number
    placement: OverlayPlacement  // The resolved placement after any flip.
    ready: boolean  // False until the floating element has been measured and positioned (avoids a flash at 0,0).
}

MenuNavigation {
    activeIndex: number  // Highlighted row, or -1.
    setActiveIndex: (index: number) => void  // Highlight a row, e.g. from a pointer moving over it.
    menuProps: { focusable: true onKeyDown: (e: KeyEventData) => void onNavigationMove: (e: NavigationEventData) => void onNavigationSubmit: (e: NavigationEventData) => void }  // Spread onto the menu container.
}

MenuNavigationOptions {
    open: boolean  // Whether the menu is open. Closing resets the highlight.
    count: number  // Number of rows.
    isDisabled?: (index: number) => boolean  // Rows that cannot be highlighted or chosen.
    onCommit: (index: number) => void  // Called with the row the user chose. The caller closes the menu.
    onClose?: () => void  // Called when the menu asks to close without choosing.
    initialIndex?: number  // Row to highlight when the menu opens. Default -1, nothing highlighted.
}

// What the caller should do in response to a key.
type MenuKeyAction = | { kind: "none" } | { kind: "move"; index: number } | { kind: "commit"; index: number } | { kind: "close" }

MenuKeyState {
    activeIndex: number  // Currently highlighted row, or -1 when nothing is highlighted.
    count: number  // Number of rows.
    isDisabled?: (index: number) => boolean  // Rows that cannot be highlighted or chosen. Defaults to none disabled.
}
```
