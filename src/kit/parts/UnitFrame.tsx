import type { ReactNode } from "react"
import { View, type Texture, type ViewStyle } from "onejs-react"
import { Art, Ornaments, padOf, sides, useArt } from "../art"
import { Icon, type IconName } from "../icons"
import { ItemPicture } from "../items/ItemPicture"
import { Bar, type BarKind } from "./Bar"
import { Say } from "./Say"
import { CooldownShade, useCooling, type CooldownTime } from "./Cooldown"

export interface PortraitProps {
    picture?: string | Texture
    icon?: IconName
    size?: number
    level?: number
    style?: ViewStyle
}

/** A face in a frame, with a level. */
export function Portrait({ picture, icon = "user", size = 88, level, style }: PortraitProps) {
    const art = useArt()
    const face = typeof picture === "string" ? art.item(picture) : picture
    const [top, right, bottom, left] = sides(art.piece("portrait")?.pad ?? 4)
    return (
        <View pickingMode="Ignore" style={{ width: size, height: size, flexShrink: 0, alignItems: "center", justifyContent: "center", ...style }}>
            {face ? <View pickingMode="Ignore" style={{ position: "absolute", top, right, bottom, left, backgroundImage: face }} /> : null}
            <Art name="portrait" />
            {face ? null : <Icon name={icon} size={size * 0.5} tone="onInset" />}
            {level === undefined ? null : (
                <View pickingMode="Ignore" style={{ position: "absolute", bottom: -8, height: 28, minWidth: 28, paddingLeft: 6, paddingRight: 6, alignItems: "center", justifyContent: "center" }}>
                    <Art name={art.has("level") ? "level" : "badge"} round={14} />
                    <Say as="count">{level}</Say>
                </View>
            )}
        </View>
    )
}

export interface UnitBar { kind: BarKind; value: number; max: number; label?: boolean | string }

export interface UnitFrameProps extends Omit<PortraitProps, "size"> {
    name: string
    /** A few words beside the name: a class, a rank. */
    note?: string
    bars: readonly UnitBar[]
    size?: number
    width?: number
    /** Under the bars, for example `Aura`s. */
    children?: ReactNode
}

/** Who someone is and how they are doing: portrait, name, bars. */
export function UnitFrame({ name, note, bars, size = 88, width = 340, picture, icon, level, children, style }: UnitFrameProps) {
    const art = useArt()
    return (
        <View pickingMode="Ignore" style={{ width, flexShrink: 0, flexDirection: "row", alignItems: "center", ...padOf(art.piece("unitFrame"), 10), ...style }}>
            <Art name="unitFrame" />
            <Portrait picture={picture} icon={icon} size={size} level={level} />
            <View pickingMode="Ignore" style={{ flexGrow: 1, flexShrink: 1, marginLeft: 12 }}>
                <View pickingMode="Ignore" style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Say as="name">{name}</Say>
                    {note ? <Say as="small" tone="muted">{note}</Say> : null}
                </View>
                {bars.map((bar, i) => <Bar key={bar.kind} {...bar} height={i === 0 ? art.metrics.bar : art.metrics.bar * 0.75} style={{ marginTop: 4 }} />)}
                {children ? <View pickingMode="Ignore" style={{ flexDirection: "row", marginTop: 6 }}>{children}</View> : null}
            </View>
            <Ornaments place="unitFrame" />
        </View>
    )
}

/** A small effect on someone, with the time it has left. */
export function Aura({ picture, icon = "bolt", time, size = 36, style }: { picture?: string | Texture; icon?: IconName; time?: CooldownTime | null; size?: number; style?: ViewStyle }) {
    const art = useArt()
    const cooling = useCooling(time)
    const face = typeof picture === "string" ? art.item(picture) : picture
    return (
        <View pickingMode="Ignore" style={{ width: size, height: size, flexShrink: 0, marginRight: 4, alignItems: "center", justifyContent: "center", ...style }}>
            <Art name={art.has("aura") ? "aura" : "slot"} />
            {face ? <ItemPicture item={{ name: "", picture: face }} size={size * 0.8} /> : <Icon name={icon} size={size * 0.56} tone="onSlot" />}
            {cooling && time ? <CooldownShade time={time} size={size} inset={3} /> : null}
        </View>
    )
}
