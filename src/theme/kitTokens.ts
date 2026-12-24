import type { ThemeTokens } from "./tokens"

/**
 * Fills in the game kit's colours from the theme's own, so a theme made before
 * the kit draws every part. Written out as plain values because the runtime USS
 * compiler does not reliably resolve a `var()` inside a `var()`.
 */
export function withKitTokens(theme: ThemeTokens): ThemeTokens {
    const onButton = theme.onButton ?? theme.fg
    const own = {
        uncommon: theme.uncommon ?? "#4fae5a",
        rare: theme.rare ?? "#3f86e0",
        epic: theme.epic ?? "#9a5be0",
        legendary: theme.legendary ?? "#ee9329",
        gain: theme.gain ?? theme.success,
        loss: theme.loss ?? theme.danger,
    }
    return {
        ...theme,
        ...own,
        ringLine: theme.ringLine ?? "rgba(0, 0, 0, 0)",
        titleBg: theme.titleBg ?? theme.surfaceRaised,
        onTitle: theme.onTitle ?? theme.fg,
        inset: theme.inset ?? theme.bg,
        onInset: theme.onInset ?? theme.fg,
        onSlot: theme.onSlot ?? theme.onInset ?? theme.fg,
        selected: theme.selected ?? theme.primary,
        accent: theme.accent ?? theme.selected ?? theme.primary,
        onSelected: theme.onSelected ?? theme.onPrimary,
        onButton,
        onTab: theme.onTab ?? onButton,
        onTabSelected: theme.onTabSelected ?? theme.onSelected ?? theme.onPrimary,
        tooltipBg: theme.tooltipBg ?? theme.overlay,
        onTooltip: theme.onTooltip ?? theme.fg,
        onTooltipMuted: theme.onTooltipMuted ?? theme.fgMuted,
        scrim: theme.scrim ?? "rgba(0, 0, 0, 0.55)",
        barGround: theme.barGround ?? theme.inset ?? theme.bg,
        onBar: theme.onBar ?? "#ffffff",
        common: theme.common ?? "#9aa1ab",
        onTooltipGain: theme.onTooltipGain ?? own.gain,
        onTooltipLoss: theme.onTooltipLoss ?? own.loss,
        onTooltipUncommon: theme.onTooltipUncommon ?? own.uncommon,
        onTooltipRare: theme.onTooltipRare ?? own.rare,
        onTooltipEpic: theme.onTooltipEpic ?? own.epic,
        onTooltipLegendary: theme.onTooltipLegendary ?? own.legendary,
        health: theme.health ?? "#d1414b",
        mana: theme.mana ?? "#3f7fdc",
        energy: theme.energy ?? "#e6b73a",
        xp: theme.xp ?? "#5bb65a",
        shield: theme.shield ?? "#dfe7ee",
    }
}
