import type { ThemeArt } from "../kit/art/types"

/**
 * Semantic design tokens for onejs-ui.
 *
 * Every field maps to a `--ojs-<kebab-case>` USS custom property emitted by
 * `applyTheme()`. Components reference these via `var(--ojs-*)` in their
 * `.module.uss` files (never inline `style=`, which cannot read USS variables).
 *
 * Values are plain USS-ready strings: colors (`#rrggbb` / `rgba(...)`),
 * lengths (`8px`), durations (`160ms`), easing keywords (`ease-in-out`).
 *
 * Swapping the whole set (light/dark/custom) is one `applyTheme()` call that
 * recompiles a single `:root`-equivalent variables sheet; Unity re-resolves the
 * cascade natively with no React re-render and no per-element style re-marshal.
 */
export interface ThemeTokens {
  // Surfaces (background layers, low to high elevation)
  /** Page/window background (lowest layer). */
  bg: string
  /** Default raised surface: cards, inputs, control fills. */
  surface: string
  /** A step above `surface` for stacked/elevated panels. */
  surfaceRaised: string
  /** Highest layer: floating overlays (dialog/popover/menu bodies). */
  overlay: string
  /** Translucent fill for subtle hover on bordered/ghost controls. */
  overlayHover: string
  /**
   * Translucent fill for the pressed (`:active`) state of bordered/ghost controls.
   * Optional; `applyTheme()` falls back to `overlayHover`, so themes that don't set
   * it keep today's behavior (no distinct pressed tint). Use a stronger alpha than
   * `overlayHover` so click-hold reads as a state change.
   */
  overlayActive?: string

  // Foreground (text) tones
  /** Primary text. */
  fg: string
  /** Secondary text (de-emphasized but readable): captions, helper text. */
  fgMuted: string
  /** Faintest text/icon tone: placeholders, disabled-ish hints, dividers' lighter use. */
  fgSubtle: string

  // Lines & focus
  border: string
  ring: string
  /** A thin line round the kit's focus ring, so it shows on light and dark alike. None when unset. */
  ringLine?: string
  /**
   * `--ojs-focus-width` (optional; default `2px`). Border thickness of the
   * keyboard focus ring, shared by every control (Button, Input, Checkbox, Radio,
   * Switch, Slider, and the `ring` primitive) so the ring is uniform and visible
   * even on sprite-skinned themes that zero out a control's resting border. Each
   * control falls back to `2px` via `var(--ojs-focus-width, 2px)`, so themes need
   * not set it. Keep it small (1-3px): Button, Input, and Switch reserve a constant
   * transparent border of this width at rest (so the ring never reflows), so a large
   * value also enlarges their resting geometry.
   */
  focusWidth?: string

  // Accent / primary action
  primary: string
  primaryHover: string
  /**
   * Pressed (`:active`) fill for primary/filled buttons. Optional; `applyTheme()`
   * falls back to `primaryHover`. Pick a step past `primaryHover` (usually darker)
   * so click-hold reads as a state change.
   */
  primaryActive?: string
  onPrimary: string

  // Status
  danger: string
  /** Hover fill for danger buttons. Optional; `applyTheme()` falls back to `danger`. */
  dangerHover?: string
  /** Pressed (`:active`) fill for danger buttons. Optional; `applyTheme()` falls back to `dangerHover`. */
  dangerActive?: string
  onDanger: string
  success: string
  warning: string
  info: string
  /** Words on each of the three. White, near black and white when left out. */
  onSuccess?: string
  onWarning?: string
  onInfo?: string

  // Radii
  radiusSm: string
  radiusMd: string
  radiusLg: string
  radiusFull: string

  // Spacing scale
  space1: string
  space2: string
  space3: string
  space4: string
  space5: string
  space6: string

  // Type scale
  fontSizeSm: string
  fontSizeMd: string
  fontSizeLg: string
  fontSizeXl: string

  // Motion
  motionFast: string
  motionBase: string
  motionSlow: string
  ease: string

  // Typography font (optional): applied on the render root, inherited by every
  // descendant (UITK `-unity-font-definition` is an inherited property). A USS
  // value: `resource("...")` (build-safe) or `url("...")` (editor-only). Omit it
  // and the panel's default font is used.
  /** `--ojs-font` */
  font?: string

  // Decoration (optional): lets a theme dress Card/Button in a 9-slice frame.
  // Each maps to a `--ojs-*` slot the components consume; omit them and the
  // components render with their flat token styling. Image fields hold a full USS
  // value (`url("...")` or `resource("...")`); slice fields hold a unitless pixel
  // inset; sliceScale holds a length (default `1px`).
  /** `--ojs-card-image` */
  cardImage?: string
  /** `--ojs-card-slice` (pixel inset, all four sides) */
  cardSlice?: string
  /** `--ojs-card-slice-scale` */
  cardSliceScale?: string
  /**
   * `--ojs-button-image` (filled intents only; secondary/ghost clear it). Also
   * applies to the `danger` intent (which has no separate frame slot), so the frame
   * art should be intent-neutral: a transparent interior that lets the per-intent
   * background-color show through: rather than baking in the primary color.
   */
  buttonImage?: string
  /** `--ojs-button-image-hover` (filled-button frame on hover) */
  buttonImageHover?: string
  /** `--ojs-button-image-active` (filled-button frame while pressed) */
  buttonImageActive?: string
  /** `--ojs-button-slice` (pixel inset, all four sides) */
  buttonSlice?: string
  /** `--ojs-button-slice-scale` */
  buttonSliceScale?: string
  /** `--ojs-input-image` (9-slice frame for the text field) */
  inputImage?: string
  /** `--ojs-input-slice` (pixel inset, all four sides) */
  inputSlice?: string
  /** `--ojs-input-slice-scale` */
  inputSliceScale?: string

  // Control skins (optional): native form controls expose an image plus shape
  // overrides (radius / border-width) so a theme can sprite-skin them. Defaults
  // preserve the flat, rounded look, so other themes are unaffected.
  /** `--ojs-checkbox-image` (unchecked box) */
  checkboxImage?: string
  /**
   * `--ojs-checkbox-image-checked` (checked box, with the check baked into the
   * sprite). Without it, the flat (un-themed) checkbox indicates "checked" by
   * filling the box with `primary`: it shows no separate check glyph (UITK's
   * native checkmark image is suppressed by the skin slot). Supply a sprite with a
   * check drawn in if you want a glyph.
   */
  checkboxImageChecked?: string
  /** `--ojs-checkbox-border-width` (default `1px`; set `0` when the sprite has its own frame) */
  checkboxBorderWidth?: string
  /** `--ojs-radio-image` (unselected ring) */
  radioImage?: string
  /** `--ojs-radio-image-checked` (selected ring, dot baked in) */
  radioImageChecked?: string
  /** `--ojs-radio-radius` (default `9px`; set `0` to square the ring) */
  radioRadius?: string
  /** `--ojs-radio-border-width` (default `1px`) */
  radioBorderWidth?: string
  /** `--ojs-radio-dot-color` (default `var(--ojs-primary)`; set transparent when the dot is baked into the sprite) */
  radioDotColor?: string
  /** `--ojs-switch-track-image` (off) */
  switchTrackImage?: string
  /** `--ojs-switch-track-image-checked` (on) */
  switchTrackImageChecked?: string
  /** `--ojs-switch-knob-image` */
  switchKnobImage?: string
  /** `--ojs-switch-radius` (default `11px`; set `0` to square the track) */
  switchRadius?: string
  /** `--ojs-switch-knob-radius` (default `7px`; set `0` to square the knob) */
  switchKnobRadius?: string
  /** `--ojs-slider-rail-image` */
  sliderRailImage?: string
  /** `--ojs-slider-thumb-image` */
  sliderThumbImage?: string
  /** `--ojs-slider-radius` (default `3px`; rail) */
  sliderRadius?: string
  /** `--ojs-slider-thumb-radius` (default `8px`) */
  sliderThumbRadius?: string
  /** `--ojs-slider-rail-slice` (9-slice inset for the rail, which stretches to width; default `0`) */
  sliderRailSlice?: string
  /** `--ojs-slider-rail-slice-scale` (default `1px`; set <1px to downscale hi-density rail art so its end caps stay crisp, mirroring the other 9-slice surfaces) */
  sliderRailSliceScale?: string

  // Overlay surfaces (optional): a 9-slice frame consumed by Dialog, Popover,
  // DropdownMenu, Drawer, and Select. No-op by default. (Toast keeps its accent
  // border and Tooltip stays flat, so neither reads this slot.)
  /** `--ojs-surface-image` (9-slice frame for floating/overlay surfaces) */
  surfaceImage?: string
  /** `--ojs-surface-slice` (pixel inset, all four sides) */
  surfaceSlice?: string
  /** `--ojs-surface-slice-scale` */
  surfaceSliceScale?: string

  // Game kit (optional): each falls back to a token above, see theme/kitTokens.ts.
  /** Title bars. Falls back to `surfaceRaised`. */
  titleBg?: string
  /** Falls back to `fg`. */
  onTitle?: string
  /** Sunk areas: item grids, fields, the ground of a bar. Falls back to `bg`. */
  inset?: string
  /** Falls back to `fg`. */
  onInset?: string
  /** A sign in a slot. */
  onSlot?: string
  /** The chosen tab, row or slot. Falls back to `primary`. */
  selected?: string
  /** Words and signs that stand out on a panel: a speaker's name. Falls back to `selected`. */
  accent?: string
  /** Falls back to `onPrimary`. */
  onSelected?: string
  /** Text on plain buttons. Falls back to `fg`. */
  onButton?: string
  /** Text on tabs that are not chosen. Falls back to `onButton`. */
  onTab?: string
  /** Text on the chosen tab. Falls back to `onSelected`. */
  onTabSelected?: string
  /** Falls back to `overlay`. */
  tooltipBg?: string
  /** Falls back to `fg`. */
  onTooltip?: string
  /** Faint text on a tooltip. Falls back to `fgMuted`. */
  onTooltipMuted?: string
  /** What a tooltip marks in colour, for a light tooltip that needs deeper ones. Each falls back to its own colour below. */
  onTooltipGain?: string
  onTooltipLoss?: string
  onTooltipUncommon?: string
  onTooltipRare?: string
  onTooltipEpic?: string
  onTooltipLegendary?: string
  /** Text on a bar, over both its fill and its ground. */
  onBar?: string
  /** The empty part of a bar. */
  barGround?: string
  /** The dimming behind a popup. */
  scrim?: string

  // Rarity. The same five in every theme.
  common?: string
  uncommon?: string
  rare?: string
  epic?: string
  legendary?: string

  // Bars
  health?: string
  mana?: string
  energy?: string
  xp?: string
  shield?: string

  /** A number that got better. Falls back to `success`. */
  gain?: string
  /** A number that got worse. Falls back to `danger`. */
  loss?: string

  /** The theme's pictures, fonts, sizes and motion for the game kit. */
  art?: ThemeArt
}
