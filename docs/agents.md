# Building a game screen: what to read, and what you would otherwise look up

Read this page and [api/kit.md](api/kit.md), and you have every part with its props. The source needs no reading.

| You are | Read |
|---|---|
| building a game's screen: a bag, a shop, settings, a HUD | [api/kit.md](api/kit.md) |
| building a tool or a menu with no game art | [api/components.md](api/components.md) |
| making a theme, or a part that wears the theme's pictures | [kit.md](kit.md), then [api/theme.md](api/theme.md) |
| making an overlay or a focus trap of your own | [api/foundation.md](api/foundation.md) |

## A screen

```tsx
import { useState } from "react"
import { render, View } from "onejs-react"
import { Bar, Confirm, GameScreen, ItemGrid, KitButton, Notices, ThemeProvider, Window, useNotice, type ItemLook } from "onejs-ui"
import { sketchTheme } from "../../Singtaa/SketchTheme/sketchTheme" // the theme's own guide has its import line

const BAG: ItemLook[] = [
    { name: "Steel Helm", picture: "helm", rarity: "uncommon", slot: "Head", stats: [{ label: "Armor", value: 14 }], price: 120, worn: [] },
    { name: "Bread", picture: "bread", count: 3, kind: "Food", text: "A little stale." },
]

function Bag() {
    const [chosen, setChosen] = useState<number>(), [asking, setAsking] = useState(false), notify = useNotice()
    return (
        <View style={{ flexGrow: 1, alignItems: "center", justifyContent: "center" }}>
            <Window title="Bag" footer={<KitButton intent="danger" disabled={chosen === undefined} onClick={() => setAsking(true)}>Drop</KitButton>}>
                <ItemGrid items={BAG} columns={5} selected={chosen} onSelect={setChosen} />
                <Bar kind="xp" value={340} max={500} label style={{ marginTop: 16 }} />
            </Window>
            <Confirm open={asking} title="Drop it?" yes="Drop" danger onNo={() => setAsking(false)} onYes={() => { setAsking(false); notify({ title: "Dropped", text: BAG[chosen!]!.name }) }} />
        </View>
    )
}

render(<ThemeProvider theme={sketchTheme}><GameScreen fit><Notices><Bag /></Notices></GameScreen></ThemeProvider>, __root)
```

With no theme yet, use `darkTheme` from `onejs-ui`: every part draws itself flat.

## What each need already has

| You need | It is |
|---|---|
| a slider, a switch, a tick box, a number with + and - | `Range`, `Toggle`, `Check`, `Stepper` |
| one of a few | `Pick` (all in sight), `Choice` (between two arrows), `Tabs` |
| a name with its control beside it | `SettingRow` |
| a key the player can change | `KeyBind` |
| "Are you sure?" | `Confirm` |
| a short message that goes away | `Notices` round the screen, then `useNotice()` |
| an item's card at the pointer, beside what is worn | nothing to add: `ItemSlot`, `ItemGrid` and `Shop` show it. `ItemCards` draws one in your layout |
| drag between slots | `ItemDrag` round them; `ItemDrop` for a place that is not a slot |
| buying and prices | `Shop`, `Currency`, `Price` |
| health, mana, a cooldown | `Bar`, `UnitFrame`, `ActionSlot` with `cooldown={{ start: performance.now(), ms }}` |
| a sign | `Icon`; the names are `Object.keys(ICONS)` |
| numbers with commas | `thousands(1250)`; `toLocaleString` leaves them out in Unity |
| something pressable of your own | `Press`: it has hover, held, focus and disabled already |

## Facts about the runtime

**Layout.** It is Unity's UI Toolkit, not a browser. Flexbox only: no grid, `gap`, `z-index` or box shadow. Later siblings draw on top. Numbers are units, one pixel at 1080p. `GameScreen fit` scales a 1920 by 1080 layout to any window. An element's default direction is a column.

**Keys and gamepads.** Arrow keys and the stick move the focus to the nearest focusable part in that direction, and Enter or the South button presses it. No focus map is needed for a normal screen.
- Put the focus somewhere when a screen opens: `focusElement(ref.current)`, or `focusFirstIn(ref.current)`.
- `Range`, `Choice` and `Stepper` are one stop each, and left and right change them.
- To send the focus somewhere else than the nearest part, handle `onNavigationMove` on the part or on a parent: `e.direction` is `"up"`, `"down"`, `"left"`, `"right"`, `"next"` or `"previous"`. Call `e.preventDefault()` and `e.stopPropagation()`, then `focusElement(...)`.
- `onNavigationCancel` is Escape or the East button.
- `preventDefault()` in `onKeyDown` does not stop the navigation event of the same key press. Handle that one too.
- A button that becomes `disabled` loses the focus. For one pressed again and again, leave it on and say why nothing happened.
- The focus ring shows only after a key or a gamepad was used, never after the mouse. That is meant.

**Events.** Change handlers of onejs-ui get the value itself: `onChange={(value) => ...}`. Those of onejs-react's own controls get an event with `e.value`.

**Every frame.** `useFrame((dt) => ...)`. For something that moves every frame, change `ref.current.style` there and not React state. `useDrawing` paints with vectors.

**Saving.** `localStorage` works everywhere: PlayerPrefs in a Unity app, the browser's own on the web. It is saved a second after the last write.

**Sound and input.** `import { audio } from "onejs-unity/audio"`, then `const blip = await audio.load(getAssetPath("sfx/blip.wav"))` and `blip.play({ volume: 0.7 })`; `audio.setMasterVolume(0.5)` is the whole game's. `import { input } from "onejs-unity/input"`, then `input.keyboard.wasKeyPressed("Space")` or `input.gamepad?.wasButtonPressed("South")`, read in `useFrame`.

**Pictures of your own.** `loadImage("images/logo.png")` from `onejs-unity/assets` reads the app's `assets/` folder and works in a build too. A theme's pictures need nothing: name them, as `picture: "helm"` above.
