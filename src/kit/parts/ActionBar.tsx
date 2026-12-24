import { createContext, useContext, useMemo, useRef, type ReactNode, type RefObject } from "react"
import { View, type PointerEventData, type Texture, type ViewStyle } from "onejs-react"
import { Art, Ornaments, padOf, useArt } from "../art"
import { Icon, type IconName } from "../icons"
import { useScreen } from "../screen"
import type { TipAlong } from "../screen/place"
import { Count } from "../items/Count"
import { ItemPicture } from "../items/ItemPicture"
import { CooldownShade, useCooling, type CooldownTime } from "./Cooldown"
import { KeyCap } from "./KeyCap"
import { Press } from "./Press"

/** The bar a slot is on, so that its tip does not cover the slots beside it, and where the bar wants its tips. */
const BarContext = createContext<{ box: RefObject<any>; tips: TipAlong } | null>(null)

export interface ActionSlotProps {
    /** Names it, and is read from the theme's items when there is a picture of that name. */
    name: string
    picture?: string | Texture
    icon?: IconName
    /** The key that fires it. */
    keyName?: string
    cooldown?: CooldownTime | null
    charges?: number
    /** Lit while the action is on. */
    active?: boolean
    disabled?: boolean
    size?: number
    tip?: ReactNode
    onClick?: (e: PointerEventData) => void
    style?: ViewStyle
}

/** One ability on an action bar. It cannot be pressed while it cools down. */
export function ActionSlot({ name, picture, icon, keyName, cooldown, charges, active = false, disabled = false, size, tip, onClick, style }: ActionSlotProps) {
    const { metrics } = useArt()
    const screen = useScreen()
    const bar = useContext(BarContext)
    const ref = useRef<any>(null)
    const side = size ?? metrics.slot
    const cooling = useCooling(cooldown)
    const hide = () => screen.hideTip(ref.current)
    const show = () => { if (tip) screen.showTip(ref.current, tip, bar?.box.current, bar?.tips) }
    return (
        <Press ref={ref} art="slot" disabled={disabled} onClick={cooling ? undefined : onClick} onPointerEnter={show} onPointerLeave={hide} onFocus={show} onBlur={hide} style={{ width: side, height: side, marginLeft: metrics.slotGap / 2, marginRight: metrics.slotGap / 2, ...style }}>
            {picture === undefined && icon ? <Icon name={icon} size={side * 0.55} tone="onSlot" style={disabled ? { opacity: 0.4 } : undefined} /> : <ItemPicture item={{ name, picture }} size={side * 0.82} style={disabled ? { opacity: 0.4 } : undefined} />}
            {cooling && cooldown ? <CooldownShade time={cooldown} size={side} /> : null}
            {active ? <Art name="slotSelected" /> : null}
            {charges === undefined ? null : <Count of={charges} side={side} />}
            {keyName ? <KeyCap of={keyName} size={22} style={{ position: "absolute", left: -4, top: -6 }} /> : null}
        </Press>
    )
}

export interface ActionBarProps {
    /** Where the slots' tips go: over the bar, or all in one place beside it, when what lies over the bar must stay in sight. Default "above". */
    tips?: TipAlong
    style?: ViewStyle
    children?: ReactNode
}

/** A row of `ActionSlot`s on a plate. */
export function ActionBar({ tips = "above", children, style }: ActionBarProps) {
    const art = useArt()
    const box = useRef<any>(null)
    const bar = useMemo(() => ({ box, tips }), [tips])
    return (
        <View ref={box} style={{ flexDirection: "row", alignSelf: "center", flexShrink: 0, ...padOf(art.piece("actionBar"), 10), ...style }}>
            <Art name="actionBar" />
            <BarContext.Provider value={bar}>{children}</BarContext.Provider>
            <Ornaments place="actionBar" />
        </View>
    )
}
