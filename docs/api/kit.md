# The game kit: every part and its props

All a game's screen needs. How the parts work together is in [kit.md](../kit.md).

Written from the source by `scripts/api.mjs`: change the source, not this page. `(and X)` after a name says it takes all of `X` too.

## Parts

```ts
// One of the kit's signs: the theme's own picture of it, or lines, which are sharp at any size.
<Icon>
    name: IconName
    size?: number  // Default 24.
    tone?: IconTone  // Default "fg".
    color?: string  // A color of your own, in place of `tone`.
    weight?: number  // Line thickness on the 24 unit grid. Default 2. A theme's own picture has none.
    style?: ViewStyle

// The root of a game's UI. Tips, dragged items and popups appear over what is in it.
<GameScreen>
    fit?: boolean  // Scale the units to the window, so a layout made at 1080p fits any size, in Unity and in an OJPlay cart. Without it the panel's own scale mode decides. Default false.
    wide?: number  // With `fit`: how many units across the layout needs in a wide window. One with less room gets it all smaller. Default 1440.
    words?: Partial<KitWords>  // The kit's own few words, for a game where things are fitted and not worn, or in another language.
    style?: ViewStyle
    children?: ReactNode

// Puts its children over everything else on the screen, in the same units.
<OnTop>
    layer?: "popup" | "drag"  // Default "popup".
    children: ReactNode

// A row of `ActionSlot`s on a plate.
<ActionBar>
    tips?: TipAlong  // Where the slots' tips go: over the bar, or all in one place beside it, when what lies over the bar must stay in sight. Default "above".
    style?: ViewStyle
    children?: ReactNode

// One ability on an action bar. It cannot be pressed while it cools down.
<ActionSlot>
    name: string  // Names it, and is read from the theme's items when there is a picture of that name.
    picture?: string | Texture
    icon?: IconName
    keyName?: string  // The key that fires it.
    cooldown?: CooldownTime | null
    charges?: number
    active?: boolean  // Lit while the action is on. Default false.
    disabled?: boolean  // Default false.
    size?: number
    tip?: ReactNode
    onClick?: (e: PointerEventData) => void
    style?: ViewStyle

// A big moment across the screen: "Victory", "Level 12".
<Banner>
    title: string
    text?: string
    width?: number  // Default 640.
    style?: ViewStyle

// How full something is: health, a craft in progress, a road to the next level.
<Bar>
    value: number
    max: number
    kind?: BarKind  // Default "health".
    color?: string  // A color of your own, in place of the kind's.
    label?: boolean | string  // Words on the bar. `true` shows the value and the maximum. Default false.
    height?: number
    trail?: boolean  // Leave a pale trail behind when the value drops. Default true.
    style?: ViewStyle

// A tick box, with its words. The words can be pressed too.
<Check>
    value: boolean
    onChange?: (value: boolean) => void
    label?: string
    disabled?: boolean
    style?: ViewStyle

// One of several, a step at a time between two arrows. The easy one on a gamepad.
<Choice>
    value: T
    options: readonly { value: T; label: string }[]
    onChange: (value: T) => void
    width?: number  // Default 280.
    disabled?: boolean  // Default false.
    style?: ViewStyle

// A line of text to type, or several with `multiline`.
<Field> (and Omit<TextFieldProps, "value" | "onChange" | "isPasswordField">)
    ref?: ElementRef<"TextField">
    value: string
    onChange?: (value: string) => void
    password?: boolean
    width?: number | "auto"  // `"auto"` leaves it to the layout. Default 280.
    style?: ViewStyle

// A key the player can change: press it, then press the new key.
<KeyBind>
    value: string
    onChange: (key: string) => void
    width?: number  // Default 140.

// One of a few, all in sight.
<Pick>
    value: T | undefined  // None is chosen while it is undefined.
    options: readonly { value: T; label: string; disabled?: boolean }[]
    onChange: (value: T) => void
    row?: boolean  // Default false.
    buttons?: boolean  // Draw them as buttons side by side, the chosen one filled in, in place of round boxes with words. Default false.
    disabled?: boolean
    style?: ViewStyle

// A number on a rail. Drag it, press the rail, or use left and right.
<Range>
    value: number
    min?: number  // Default 0.
    max?: number  // Default 100.
    step?: number  // Default 1.
    onChange?: (value: number) => void
    disabled?: boolean  // Default false.
    width?: number  // Default 240.
    style?: ViewStyle

// One setting: its name, a few words on it, and its control at the right.
<SettingRow>
    label: string
    hint?: string
    children?: ReactNode
    style?: ViewStyle

// How many: minus, the number, plus. One stop for the focus: left and right change the number, so a gamepad never stands on a button that has just turned off.
<Stepper>
    value: number
    min?: number  // Default 0.
    max?: number  // Default 99.
    onChange: (value: number) => void
    style?: ViewStyle

// On or off, as a switch.
<Toggle>
    value: boolean
    onChange?: (value: boolean) => void
    label?: string
    disabled?: boolean
    style?: ViewStyle

// The dark clock hand over a slot that is not ready, with the seconds left when the wait is long enough to read them.
<CooldownShade>
    time: CooldownTime
    size: number
    inset?: number  // Default 4.

// What the player has to spend, in a plate of its own.
<Currency>
    amount: number
    style?: ViewStyle

// A coin and a number.
<Price>
    amount: number
    have?: number  // What the player has. The price turns to the loss color when it is not enough.
    tone?: SayTone  // Default "onInset".
    as?: SayProps["as"]  // The number's role. Default `number`.
    size?: number  // The coin's. Default 20.
    style?: ViewStyle

// Someone speaking, and what the player can say back. A press shows the rest of the line at once, and Escape goes on where there is only one answer.
<Dialogue>
    speaker: string
    picture?: string | Texture
    text: string
    choices?: readonly { label: string; onClick: () => void; disabled?: boolean }[]  // What the player can answer. With none, one button goes on.
    onNext?: () => void
    next?: string  // Default "Next".
    width?: number  // Default 860.
    style?: ViewStyle

// A square button with one sign on it.
<IconButton>
    ref?: ElementRef<"View">
    icon: IconName
    size?: number  // Default 44.
    selected?: boolean
    disabled?: boolean
    onClick?: (e: PointerEventData) => void
    style?: ViewStyle

// A button in the theme's art.
<KitButton>
    ref?: ElementRef<"View">
    intent?: "primary" | "secondary" | "danger"  // Default "secondary".
    size?: "sm" | "md" | "lg"  // Default "md".
    icon?: IconName
    disabled?: boolean
    selected?: boolean
    onClick?: (e: PointerEventData) => void
    className?: string
    style?: ViewStyle
    children?: ReactNode  // Words are set in the theme's button lettering; anything else goes in as it is.

// A key or a gamepad button, for a hint: `<KeyCap of="E" />`.
<KeyCap>
    of: string
    size?: number
    style?: ViewStyle

// What a key does: the key, then the words.
<KeyHint>
    of: string
    children: string
    style?: ViewStyle

// One line in a list.
<ListRow>
    icon?: IconName
    selected?: boolean  // Default false.
    disabled?: boolean
    onClick?: (e: PointerEventData) => void
    end?: ReactNode  // At the right end.
    style?: ViewStyle
    children?: ReactNode  // Words, or parts of your own.

// Rows and columns: a scoreboard, a server list. Press a heading to sort by it.
<Table>
    columns: readonly TableColumn<Row>[]
    rows: readonly Row[]
    selected?: string
    onSelect?: (id: string) => void
    height?: number
    style?: ViewStyle

// Goes inside the `GameScreen`, around what calls `useNotice`.
<Notices>
    children?: ReactNode
    most?: number  // How many show at once. A new one takes the place of the oldest. Default 3.
    place?: "top" | "bottom" | "own"  // The edge they stand at, over everything. `"own"` leaves it to a `NoticeList` in your layout. Default `"top"`.

// The notices, at a place of your own: inside `<Notices place="own">`, wherever they cover nothing one presses.
<NoticeList>
    rise?: boolean  // Default false.
    style?: ViewStyle

// The message itself, with no timing.
<NoticeCard>
    title: string
    text?: string
    picture?: string | Texture
    icon?: IconName
    rarity?: Rarity
    ms?: number

// A framed area.
<Panel> (and Omit<ViewProps, "ref">)
    ref?: ElementRef<"View">
    kind?: "raised" | "inset" | "plain"  // `raised` is a frame of its own, `inset` is sunk into what it is in, `plain` only spaces its content. Default "raised".
    children?: ReactNode

// Asks before something that matters. The focus starts on No, and goes back to where it was.
<Confirm>
    open: boolean
    title: string
    text?: string  // What happens, in a line or two.
    yes?: string  // Default "Yes".
    no?: string  // Default "No".
    danger?: boolean  // Yes throws something away. Default false.
    onYes: () => void
    onNo: () => void
    children?: ReactNode

// A pause or start menu: a window of large buttons.
<Menu>
    title?: string
    entries: readonly MenuEntry[]
    width?: number  // Default 380.
    onClose?: () => void

// Something over the whole screen, with the rest dimmed. Focus stays in it until it closes.
<Popup>
    open: boolean
    onClose?: () => void  // Escape, a gamepad's East button, and a press outside. Leave it out for one that must be answered.
    children?: ReactNode

// Anything a player can press: it draws one piece in all its states, answers mouse, touch, Enter, Space and gamepad South, and shows the focus ring.
<Press> (and Omit<ViewProps, "ref" | "onClick">)
    ref?: ElementRef<"View">
    art: PieceName  // The piece it is drawn with.
    selected?: boolean  // Default false.
    disabled?: boolean  // Whether this element is disabled. When `true`, the reconciler calls `VisualElement.SetEnabled(false)` on the underlying C# element, which applies the `:disabled` USS pseudo-class, blocks pointer events, and prevents the element and its descendants from receiving focus. Removing the prop (or setting it to `false`) restores the element to `SetEnabled(true)`. Every VisualElement starts enabled by default.
    onClick?: (e: PointerEventData) => void
    still?: boolean  // Hold still when hovered or pressed: for a part inside a row or a frame. Default false.
    round?: number  // Corner radius of the ring, and of the part itself when it is drawn flat.
    ring?: number  // Corner radius of the ring alone, when the part's art has other corners than `round`. Default round === undefined ? undefined : round + 4.
    children?: ReactNode

// Words, in the theme's font for what they are for.
<Say>
    as?: TextRole  // What the words are for. The theme gives each role its font, size and outline. Default `label`.
    tone?: SayTone
    align?: "left" | "center" | "right"
    style?: ViewStyle
    children?: ReactNode

// Content that scrolls, with the theme's own scrollbar: wheel, touch, a thumb to drag, and the focus of keys and gamepads, which it follows.
<ScrollArea>
    height?: number
    gap?: number  // Room between what scrolls and the bar. Default 10.
    style?: ViewStyle
    children?: ReactNode

// What is for sale: a row each with picture, name, what it is, price and main number.
<Shop>
    items: readonly T[]
    have: number  // What the player has to spend.
    onBuy: (item: T, index: number) => string | void  // May give back why it cannot be bought ("Your bag is full"): the row says it for a moment. Too little money it says by itself.
    buy?: string  // The word for a button that buys, such as "Buy". A press on a row then only chooses it, and the button comes up in it. Without this a press on a row buys at once.
    columns?: number  // Default 2.
    closed?: (item: T) => string | undefined  // Words in place of the price: "Sold". The row cannot be pressed.
    priceAt?: "under" | "right"  // "right" gives the price the row's right end and keeps it there in a closed row, with the main number under the name. For goods bought by price. Default "under", with the main number at the right.
    style?: ViewStyle

// One of a player's numbers: its label, and when pointed at what it does and where it comes from.
<Stat>
    label: string
    value: number
    next?: number  // What it would be with the item the player points at: shown as 3 > 13.
    text?: string  // What it does, shown when the player points at it.
    from?: readonly { name: string; value: number }[]  // Which thing gives how much of it. Default [].
    style?: ViewStyle

// Tabs. The chosen one lies over the panel's edge where the theme joins them.
<Tabs>
    items: readonly TabItem[]
    value: string
    onChange: (value: string) => void
    side?: "top" | "side"  // Along the top of what they open, or down its side. Default "top".
    fill?: boolean  // Share the row's width equally. Default true along the top.
    style?: ViewStyle

// Quests and their steps, ticked off as they are done.
<TaskList>
    tasks: readonly Task[]
    style?: ViewStyle

// A small effect on someone, with the time it has left.
<Aura>
    picture?: string | Texture
    icon?: IconName  // Default "bolt".
    time?: CooldownTime | null
    size?: number  // Default 36.
    style?: ViewStyle

// A face in a frame, with a level.
<Portrait>
    picture?: string | Texture
    icon?: IconName  // Default "user".
    size?: number  // Default 88.
    level?: number
    style?: ViewStyle

// Who someone is and how they are doing: portrait, name, bars.
<UnitFrame> (and Omit<PortraitProps, "size">)
    name: string
    note?: string  // A few words beside the name: a class, a rank.
    bars: readonly UnitBar[]
    size?: number  // Default 88.
    width?: number  // Default 340.
    children?: ReactNode  // Under the bars, for example `Aura`s.
    style?: ViewStyle
    picture?: string | Texture
    icon?: IconName
    level?: number

// A framed window with a title. It opens the way the theme moves.
<Window>
    title?: string
    onClose?: () => void  // Shows a close button and is called when it is pressed.
    draggable?: boolean  // Let the player move it by its title. Default false.
    footer?: ReactNode  // Drawn across the bottom, inside the frame.
    tipTop?: number  // The cards of things in it stand beside it, and no higher than this many units under its top: for a neighbor whose upper part must stay in sight.
    width?: number
    height?: number
    style?: ViewStyle
    children?: ReactNode

// Lets items be dragged between the `ItemSlot`s inside it that have a `place`.
<ItemDrag>
    onMove: (from: string, to: string) => void  // A slot's item was dropped on another slot. The names are the slots' `place`.
    onDropOutside?: (from: string) => void  // Dropped where there is no slot.
    fits?: (from: string, to: string) => boolean | undefined  // Whether a place takes what is held: those that do light up, the others go dim. Undefined leaves a slot as it is.
    children?: ReactNode

// A place of any shape that takes a dragged item: a person's card, a chest, a stove. Inside an `ItemDrag`, whose `fits` dims it when it does not take what is held.
<ItemDrop>
    place: string
    children?: ReactNode
    style?: ViewStyle

// An item's picture in the frame of its rarity, to look at and not to press: beside a name, in a row, large on a page.
<ItemFrame>
    item: ItemLook
    size?: number
    faint?: boolean  // Fainter, for something the player can't have now. Default false.
    style?: ViewStyle

// A bag: slots in rows. The arrow keys and a gamepad's stick move between them.
<ItemGrid>
    items: readonly (T | null | undefined)[]
    columns: number
    name?: string  // Names the slots `name:0`, `name:1` and so on, for an `ItemDrag`.
    selected?: number
    onSelect?: (index: number) => void
    slotSize?: number
    hint?: string | ((item: T, index: number) => string | undefined)
    slot?: (item: T | null | undefined, index: number) => Partial<ItemSlotProps> | undefined  // More for one slot.
    framed?: boolean  // Sink the grid into the window. Default true.
    style?: ViewStyle
    children?: ReactNode

// An item's picture, or its sign if it has none.
<ItemPicture>
    item: ItemLook
    size: number
    tone?: IconTone  // Default "onSlot".
    style?: ViewStyle

// One place for an item.
<ItemSlot>
    item?: ItemLook | null
    place?: string  // The slot's name for dragging, inside an `ItemDrag`.
    size?: number
    selected?: boolean  // Default false.
    disabled?: boolean  // Default false.
    locked?: boolean  // Default false.
    fresh?: boolean  // Marks an item the player has not looked at yet. Default false.
    empty?: IconName | ItemLook  // What belongs here, shown faintly while it is empty: a sign, or an item's picture.
    name?: string  // What belongs here, in words: shown when the player points at it while it is empty.
    tip?: boolean  // Show the item's card on hover and focus. Default true.
    hint?: string  // The card's last line: what a click does.
    onClick?: (e: PointerEventData) => void
    onHover?: () => void
    pointed?: boolean  // The mouse is on the row around the slot, which shows the card as the slot itself does. Default false.
    style?: ViewStyle

// An item's card, and beyond it a card for each thing worn in its place now (`item.worn`). What a slot shows.
<ItemCards>
    item: ItemLook
    hint?: string

// What an item is, as a card. Always in one order: name in its rarity's color, where it is worn and what it is, its numbers with the main one larger, what it needs, a line of its own, what changes if the player wears it, its price, what a press does.
<ItemTooltip>
    item: ItemLook
    hint?: string  // A line at the bottom: what a click does. Left out while something the item needs is missing.
    heading?: string  // A line over the name: "Worn now".
    width?: number
```

## Hooks and helpers

```ts
ICONS: { readonly close: { readonly line: "M6 6L18 18M18 6L6 18"; }; readonly check: { readonly line: "M5 12.5L10 17.5L19 7"; }; readonly plus: { readonly line: "M12 5V19M5 12H19"; }; readonly minus: { readonly line: "M5 12H19"; }; ... 43 more ...; readonly info: { ...; }; }

// The item the player points at, in any slot of the screen, or null: to show what it would change.
usePointed<T>(): T | null

// The screen's size and scale. Works only inside a `GameScreen`.
useScreen(): ScreenSpace

// Whether a wait is still running. Renders once more when it ends.
useCooling(time: CooldownTime | null | undefined): boolean

// Shows a short message at the edge of the screen: an item found, a quest done.
useNotice(): (notice: Notice) => void

// What is being dragged in the `ItemDrag` around this part. Null without one.
useItemDrag(): ItemDragState | null
```

## Types

```ts
type IconName = keyof typeof ICONS

type IconTone = "fg" | "muted" | "accent" | "onTitle" | "onInset" | "onSlot" | "onButton" | "onPrimary" | "onDanger" | "onTab" | "onTabSelected" | "onSelected" | "onTooltip" | "gain" | "loss"

// What the kit says by itself.
KitWords {
    worn: string  // Over the card of what is worn in an item's place, and in that card's place when it is empty.
    nothingWorn: string
    ifWorn: string  // Over what changes if the player wears it.
    short: (missing: number) => string  // In a shop's row when the player has too little.
}

ScreenSpace {
    width: number  // The screen's size in units.
    height: number
    scale: number  // Window pixels to one unit.
    tall: boolean  // Taller than wide: a phone held upright.
    toUnits: (box: Box) => Box  // Turns a position or box from an event or `worldBound` into this space.
    showTip: (anchor: any, tip: ReactNode, window?: any, where?: TipPlace) => void  // Shows a tip beside an element until `hideTip` is called with the same element. With the `window` it is in, the tip stays outside that: beside it, or where `where` says.
    hideTip: (anchor: any) => void
}

type BarKind = "health" | "mana" | "energy" | "xp" | "shield"

// A wait that started at `start` (from `performance.now()`) and lasts `ms`.
CooldownTime {
    start: number
    ms: number
}

TableColumn {
    key: string & keyof Row
    label: string
    grow?: number  // A share of the width. Default 1.
    align?: "left" | "right" | "center"
    sort?: boolean
    render?: (row: Row) => ReactNode
}

MenuEntry {
    label: string
    onClick: () => void
    intent?: "primary" | "secondary" | "danger"
    disabled?: boolean
}

TabItem {
    value: string
    label?: string
    icon?: IconName
    disabled?: boolean
}

Task {
    id: string
    title: string
    steps: readonly TaskStep[]
}

TaskStep {
    text: string
    have?: number
    need?: number
    done?: boolean
}

UnitBar {
    kind: BarKind
    value: number
    max: number
    label?: boolean | string
}

// What is being dragged, for a place that draws its own answer to it.
ItemDragState {
    from: string | null  // The place the held item came from. Null when nothing is held.
    over: string | null  // The place the held item is over.
    takes: (place: string) => boolean | undefined  // Whether a place takes the item that is held. Undefined when nothing is held or it does not matter.
}

// What the kit shows of an item. Your own item type can carry more.
ItemLook {
    name: string
    picture?: string | Texture  // A name in the theme's `items`, or a picture of your own.
    icon?: IconName  // A sign, for something with no picture.
    rarity?: Rarity
    count?: number
    slot?: string  // Where it is worn: "Head", "Main hand".
    kind?: string  // What it is: "Longsword", "Food".
    use?: string  // What it is for, in a few words, when its numbers do not say it: "For the anvil". Shown in a shop's row and on the card.
    stats?: readonly ItemStat[]  // Its numbers, the main one first: a shop's row shows that one. A value of 0 shows only as a change.
    text?: string
    needs?: readonly { text: string; met: boolean }[]  // What it takes to use it, and whether the player has that.
    price?: number
    priceLabel?: string  // What the price is, on the card, when it is not what the thing costs: "Sells for".
    worn?: readonly ItemLook[]  // What the player has in its place now: each gets its own card beside this one. An empty list says nothing is worn there. Leave it out for what is not worn.
}

ItemStat {
    label: string
    value: string | number
    change?: number  // How much it goes up or down if the player wears this. Comes last on the card, and a main number that goes up has an arrow in the shop.
}

type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary"
```
