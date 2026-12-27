# The game kit

One set of game parts. Every theme draws all of them in its own art, and a theme with no art still works: each part draws itself flat from the color tokens.

The names on this page are settled. Themes, demos and pages build on them.

```tsx
import { ThemeProvider, GameScreen, Window, ItemGrid, Currency } from "onejs-ui"
import { royalTheme } from "./royalTheme"

<ThemeProvider theme={royalTheme}>
    <GameScreen>
        <Window title="Bag" onClose={close} footer={<Currency amount={1250} />}>
            <ItemGrid items={bag} columns={5} selected={chosen} onSelect={setChosen} />
        </Window>
    </GameScreen>
</ThemeProvider>
```

A screen needs only `react` and `onejs-ui`: `View`, `useFrame` and `useDrawing` of onejs-react come with the kit, so the same file runs in a Unity app and in an OJPlay cart.

## The root

`GameScreen` is the root of a game's screen. Tips, dragged items, popups and notices show over what is in it. `fit` scales a layout made at 1920 by 1080 to any window, in Unity and in an OJPlay cart. Without it the panel's own scale mode decides. Say how many units `wide` your layout is when it needs more than 1440, and a window with less room gets it smaller. It shows no focus ring until the player uses keys or a gamepad. `words` changes the few words the kit says by itself, such as "Worn now", for another language or a game where parts are fitted.

`OnTop` puts something of your own over everything. `useScreen()` gives the screen's size in units. `usePointed()` gives the item the player points at in any slot, or null, so a character's numbers can show what it would change.

## Parts

| Group | Parts |
|---|---|
| Frames | `Window` (`title` `onClose` `draggable` `footer`, `tipTop` when the cards of its things must leave the upper part of a neighbor in sight), `Panel` (`kind`: raised, inset, plain), `Tabs` (`side`: top, side), `Banner`, `ScrollArea` |
| Items | `ItemSlot` (rarity, count, `locked` `fresh` `empty` `selected` `hint`, `name` for what belongs in it while it is empty; `empty` is a sign or an item's faint picture), `ItemFrame` (the picture in its rarity's frame, to look at and not to press), `ItemGrid`, `ItemDrag` around the slots that swap (`fits` lights the slots that take what is held and dims the places that do not), `ItemDrop` (a place of any shape that takes a dragged item: a card, a chest), `useItemDrag` (`from`, `over`, `takes`, for a place that draws its own answer), `ItemTooltip`, `ItemCards` (the item beside what is worn), `ItemPicture`, `Currency`, `Price` |
| Status | `Bar` (`kind`: health, mana, energy, xp, shield; `label`, `trail`), `Portrait`, `UnitFrame`, `Aura`, `Stat` (a player's number: `next` shows 3 > 13, `text` and `from` say what it does and what gives it) |
| Actions | `ActionBar` (`tips="beside"` when what lies over the bar must stay in sight), `ActionSlot` (`cooldown` `charges` `keyName` `active`), `CooldownShade`, `useCooling`, `KeyCap`, `KeyHint` |
| Lists | `ListRow`, `Table` (sort, select), `TaskList` |
| Screens | `Menu`, `Confirm` (a yes or no question: the focus starts on No, and goes back to where it was), `Popup`, `Dialogue`, `Shop`, `SettingRow`, `KeyBind` |
| Controls | `KitButton` (`intent`: primary, secondary, danger; `size`: sm, md, lg; `icon`), `IconButton`, `Check`, `Pick` (all in sight; `buttons` draws them side by side as buttons), `Choice` (between two arrows), `Toggle`, `Range`, `Stepper`, `Field` |
| Messages | `Notices` (`place`: top, bottom) inside the `GameScreen`, then `useNotice()` to show one; `place="own"` and a `NoticeList` to show them at a place in your layout; `NoticeCard` alone |
| Words and signs | `Say` (`as` a role, `tone`), `thousands(1250)` for `1,250` (in Unity `toLocaleString` leaves the comma out), `Icon` (`ICONS` lists the names) |
| For parts of your own | `Press`, `Art`, `FocusRing`, `HOST_CLASS`, `Ornaments`, `Appear`, `moveElement`, `padOf`, `useArt()` |

An item is an `ItemLook`: `name`, `picture` (a name in the theme's `items`, or a texture), `rarity`, `count`, `slot` (where it is worn), `kind`, `use` (what it is for), `stats` (the main number first), `text`, `needs`, `price`, and `worn`, what the player has in its place now. Your own item type can carry more.

- Every card has one order: name, place and kind, numbers, use, needs, a line of its own, what changes if it is worn, price, what a press does. Say what the price is with `priceLabel` when it is not the cost: "Sells for".
- With `worn` a second card stands beyond it for each thing worn: the item's own is next to the pointer. An empty list says nothing is worn there. Leave it out for food and materials.
- A card stands outside the window its slot is in, on the nearer side with room.
- A row in `Shop` shows place and kind, or `use`, and the main number, with an arrow when it is better than what is worn. In a narrow shop the number stands under the name instead. With `priceAt="right"` the price has the right end, in closed rows too. When `onBuy` gives back a reason, or the money is short, the row says so where the player pressed. With `buy="Buy"` a press only chooses the row and a button in it buys: for things a player would be sorry to buy by accident.

A cooldown is `{ start: performance.now(), ms }`.

## States

Every part a player can press has the same ones.

| State | What changes |
|---|---|
| rest | the plain part |
| hover | lighter, small parts grow a little |
| pressed | darker, lit from below, sinks |
| focus | the theme's `ring`, with a thin `ringLine` round it if it has one, for keyboard and gamepad only |
| selected | the accent rim |
| disabled | gray, no hover, still readable |

Hover, press and focus are layers that USS shows and hides, so they cost no React render. A theme with no `down` picture of a part shows its resting picture a little darker while it is held. A slider's thumb keeps its look, since it answers by moving.

## Keys and gamepad

Arrow keys and a gamepad's stick move the focus, and there is nothing to set. Unity looks for the next control straight ahead only, along a strip as wide as the control, and goes round to the strip's other end when that is empty. Inside a `GameScreen` a step that finds nothing ahead goes to the nearest control that lies aside, in the same window first, so a page's controls can be reached from a tab at the far right. Left and right only go to what lies more beside than above or below, and what is nearly level comes first. They stop at the end of a line: only up and down go round. Inside a `Popup` the focus stays in it.

`Range`, `Choice` and `Stepper` use left and right for their value. A part of your own that uses a step calls `preventDefault()` on the event, and leaves it alone when `defaultPrevented` is already set.

Enter, Space and a gamepad's South button press the control with the focus. Escape and East close a `Popup`.

## Color tokens

All optional. A theme from before the kit gets each one from a token it already has (`theme/kitTokens.ts`).

| Token | For | Falls back to |
|---|---|---|
| `titleBg` `onTitle` | title bars | `surfaceRaised`, `fg` |
| `inset` `onInset` | sunk areas: grids, fields | `bg`, `fg` |
| `barGround` | the empty part of a bar | `inset` |
| `selected` `onSelected` | chosen tabs, rows, slots | `primary`, `onPrimary` |
| `accent` | a word that stands out: a speaker's name, the title's mark | `selected` |
| `onSlot` | a sign in a slot: a lock, what belongs there | `onInset` |
| `onButton` `onTab` | words on plain buttons and on tabs | `fg` |
| `onTabSelected` | words on the chosen tab, for one that takes the page's color | `onSelected` |
| `tooltipBg` `onTooltip` `onTooltipMuted` | tooltips | `overlay`, `fg`, `fgMuted` |
| `onTooltipGain` `onTooltipLoss` `onTooltipUncommon` to `onTooltipLegendary` | the same meanings, readable on the tooltip's ground | `gain`, `loss`, the rarities |
| `onBar` | words on bars | white |
| `scrim` | the dimming behind a popup | black, half clear |
| `common` `uncommon` `rare` `epic` `legendary` | rarity | gray, green, blue, violet, orange |
| `health` `mana` `energy` `xp` `shield` | bars | red, blue, yellow, green, white |
| `gain` `loss` | stats up and down | `success`, `danger` |

Rarity means the same in every theme: the same five hues, in the theme's own shades.

## Art

`theme.art` holds everything that is not a color.

| Field | What it is |
|---|---|
| `folder` | put before every picture and font name, such as `Singtaa.RoyalTheme/` |
| `density` | picture pixels to a unit. Default 2, exact at 4K |
| `crisp` | no smoothing, for pixel art. |
| `pieces` | the table of parts, below |
| `fonts` | `body`, `title`, `number`, and any role of `text`, such as `button` (which `tab` follows) |
| `text` | a style for each role: `title` `head` `name` `body` `label` `small` `count` `number` `button` `tab`. `title` has the color of title bars: on a panel take `head`, or give it a `tone` |
| `metrics` | sizes in units, below. `fontStep` rounds the sizes of words a part sets, for a pixel font |
| `titleMark` | goes before a title's words, such as `//` |
| `ornaments` | what sticks out of a `window`, `panel`, `tooltip`, `toast`, `unitFrame` or `actionBar`: a bow, a strip of tape, a corner |
| `tones` | a look for words of one color, by tone: a glow, an outline |
| `motion` | how a `window`, `tooltip` and `toast` come in (`ms`, `ease`: out, back, steps; `scale` `x` `y` `rotate`), and `over`, `down`, `sink` for what is pressed; `glint`: `ms`, `ease` |
| `barShape` | a fill in blocks: `step`, `gap`, `lean` |
| `cooldown` | the shade over a slot that is not ready: `color`, `opacity`, `radius` for a round slot, `ground` for a disc of that color behind the seconds |
| `items` | item pictures and faces by name |
| `signs` | the theme's own signs: `pictures` by `IconName`, white on clear, which each part colors like its words. `size` is how wide one is (default 24 units); a `crisp` theme draws them only at whole multiples of it. A name left out keeps the kit's lines |

One unit is one pixel at 1080p.

### Pieces

A name a theme leaves out is drawn flat from its tokens.

| Group | Names |
|---|---|
| Frames | `window` `title` `glint` (a light that crosses a title as it opens and a main button under the pointer) `crest` `close` `panel` `inset` `banner` `divider` `tooltip` `toast` `unitFrame` `actionBar` |
| Buttons | `button` `buttonPrimary` `buttonDanger` `iconButton` `tab` `tabSide` `field` `row` |
| Slots | `slot` `slotCommon` `slotUncommon` `slotRare` `slotEpic` `slotLegendary` `slotSelected` |
| Bars | `barFrame` `barGround` (under the fill, as large as the frame) `barFill` `barTip` `barLabel` (behind the words; a bar in blocks gets a plain plate without it) `portrait` `aura` (a round or small box for `Aura`; `slot` without it) `coin` `keycap` `badge` (something new) `level` (behind the level on a portrait; `badge` without it) `count` (behind how many, on a slot) |
| Controls | `checkbox` `checkboxOn` `radio` `radioOn` `switch` `switchOn` `knob` `rail` `railFill` `thumb` `scrollRail` `scrollThumb` |

```ts
button: { image: "button.png", over: "button-over.png", down: "button-down.png", off: "button-off.png", slice: [20, 30, 20, 30], outset: 6, pad: [0, 26, 0, 26] }
```

| Field | What it is |
|---|---|
| `image` | at rest |
| `over` `down` `on` `onOver` `off` | hover, pressed, selected, selected and hover, disabled |
| `slice` | what must not stretch, from each edge |
| `outset` | how far the picture reaches past the part's own box: a shadow, a glow |
| `pad` | the room inside for what the part holds |
| `trim` | small pictures repeated along a side, a whole number of times: `image`, `on` (while chosen), `off` (while disabled), `width`, `height`, `side`, `in` (how far inside the edge, below zero hangs out), `ends` (free at the start and end) |

Sizes are in units, one number or `[top, right, bottom, left]`. Draw `barFill` in grays: the kit colors it for each kind of bar.

### Metrics

`slot` `slotGap` `bar` `title` `titleRise` `titleInset` `titleEnd` `titleAlign` `titleGlint` (how far inside the title's box its light stays) `close` `closeAt` `buttonSm` `buttonMd` `buttonLg` `tab` `tabGap` `tabOverlap` `row` `check` `switchWidth` `switchHeight` `thumb` `rail` `scroll` `keycap` `ringRadius`

`titleRise` lifts the title over the window's top edge, `titleInset` holds it in from the sides, and `titleEnd` shortens it at the right when a close button stands there. `tabOverlap` lets a tab run into what it opens. The defaults are in `kit/art/types.ts`.

## Where the art is loaded from

In Unity a name is a `Resources` path, and nothing has to be set. In an OJPlay cart it is one of the cart's files, so say how to load it before the first render:

```tsx
import { loadFont, loadTexture, mount } from "oj"

const file = (name: string) => "art/" + name.split("/").pop()
setArtLoader({ picture: (name) => loadTexture(file(name)), font: (name) => loadFont(file(name)) })
```

`node scripts/cart-kit.mjs <cart folder>` puts the kit into a cart as one file, since a cart cannot install a package. Mount with `{ theme: false }`, so the cart's own theme is the only one.

## The older components

`Button`, `Checkbox`, `Switch`, `Slider`, `Input`, `Select` and `RadioGroup` hand over to the kit's part when the theme draws it. `Card`, `Dialog`, `Drawer`, `Popover`, `DropdownMenu`, `Toast` and `Tooltip` keep their own behavior and take the theme's frame (`useSurface`). `Badge`, a ghost button, an upright slider and an input with a label inside it stay flat, in the theme's colors.

## What stays

`pixel`, `kawaii` and `sketch`, their exports, and every token and component from before the kit, with the same meaning.
