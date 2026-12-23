# The game kit

One set of game parts. Every theme draws all of them in its own art. A theme with no art still works: each part draws itself flat from the colour tokens.

## Parts

| Group | Parts | New |
|---|---|---|
| **Frames** | `Window` (title, crest, close, drag, footer), `Panel` (plain, inset, raised), `Tabs` (top, side), `Banner`, `Divider`, `ScrollArea` | all but Divider |
| **Items** | `ItemSlot` (rarity, count, locked, new), `ItemGrid` (drag, swap, arrow keys), `ItemTooltip`, `Currency`, `Price` | all |
| **Status** | `Bar` (health, mana, energy, XP, cast; smooth or in steps; a trail after a hit), `Portrait`, `UnitFrame`, `Aura` (icon with a timer) | all |
| **Actions** | `ActionBar`, `ActionSlot` (cooldown, charges, key, off), `KeyCap` (keyboard, mouse, pads) | all |
| **Lists** | `List`, `Table` (sort, select), `TaskList` (quests, steps, progress) | all |
| **Screens** | `Menu`, `Confirm`, `Dialogue` (speaker, choices), `Shop`, `Settings` (rows, key bindings) | all |
| **Controls** | `Button`, `IconButton`, `Checkbox`, `RadioGroup`, `Switch`, `Slider`, `Stepper`, `Input`, `Select` | IconButton, Stepper |
| **Over the top** | `Dialog`, `Drawer`, `Popover`, `DropdownMenu`, `Tooltip`, `Toast`, `Badge` | none, all get art |
| **Icons** | `Icon`: 48 one-colour signs for buttons and menus. Each theme adds 24 or more item pictures of its own | all |

## States

Every part a player can press has the same seven, and they all share one outline.

| State | What changes |
|---|---|
| rest | the plain part |
| hover | lighter, small parts grow a little |
| pressed | darker, lit from below, small parts shrink |
| focus | the theme's ring, for keyboard and gamepad only |
| selected | the accent rim |
| selected and hover | the accent rim, lighter |
| disabled | grey, no hover, still readable |

## Colour and type tokens

All new, all optional. A theme from before the kit gets each from a token it already has.

| Token | For | Falls back to |
|---|---|---|
| `titleBg`, `onTitle` | title bars | `surfaceRaised`, `fg` |
| `inset`, `onInset` | sunk areas: grids, fields, bar grounds | `bg`, `fg` |
| `selected`, `onSelected` | chosen tabs, rows, slots | `primary`, `onPrimary` |
| `tooltipBg`, `onTooltip` | tooltips | `overlay`, `fg` |
| `common` `uncommon` `rare` `epic` `legendary` | rarity | grey, green, blue, violet, orange |
| `health` `mana` `energy` `xp` `shield` | bars | red, blue, yellow, green, white |
| `gain`, `loss` | stats up and down | `success`, `danger` |
| `slotSize`, `slotGap`, `barHeight`, `titleHeight` | sizes | 64, 8, 24, 56 |
| `fontTitle`, `fontNumber` | the two other fonts | `font` |
| `titleCase` | `none` or `upper` | `none` |

## Art

`art` is one table on the theme: a piece's name, and its picture for each state.

```ts
art: {
    window: { image: "window.png", slice: [48, 48, 48, 48] },
    button: { image: "button.png", slice: [20, 24, 20, 24], over: "button-over.png", down: "button-down.png", off: "button-off.png" },
}
```

| Pieces |
|---|
| `window` `title` `crest` `close` `panel` `inset` `banner` `divider` `tooltip` `toast` |
| `button` `buttonPrimary` `buttonDanger` `iconButton` `tab` `tabSide` `field` `row` |
| `slot` `slotCommon` to `slotLegendary` `slotSelected` `cooldown` `actionBar` `keycap` `badge` |
| `barFrame` `barFill` `barTip` `portrait` `unitFrame` `coin` |
| `checkbox` `checkboxOn` `radio` `radioOn` `switch` `switchOn` `knob` `rail` `railFill` `thumb` `scrollRail` `scrollThumb` |

- **One size rule.** One unit is one pixel at 1080p. Pictures have two pixels for each unit, so they are exact at 4K and sharp at 720p.
- **Corners are pictures, the rest is made by script.** Nothing with detail in it is ever stretched.
- **States are layers.** All pictures of a part are there from the start and USS shows the right one, so hover costs no React render.
- **Two ways to load.** In Unity a name is a `Resources` path. In an OJPlay cart it is a file of the cart. The theme file is the same.
- **A missing piece is not an error.** The part draws flat from the tokens.

## What stays

`pixel`, `kawaii` and `sketch`, their exports, and every token and component of today, with the same meaning.
