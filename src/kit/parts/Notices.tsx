import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react"
import { View, type Texture, type ViewStyle } from "onejs-react"
import { Appear, Art, Ornaments, padOf, useArt } from "../art"
import type { IconName } from "../icons"
import { ItemPicture } from "../items/ItemPicture"
import type { Rarity } from "../items/types"
import { OnTop } from "../screen"
import { Say } from "./Say"

export interface Notice { title: string; text?: string; picture?: string | Texture; icon?: IconName; rarity?: Rarity; ms?: number }

type Shown = readonly (Notice & { id: number })[]

const NoticeContext = createContext<(notice: Notice) => void>(() => {})
const ShownContext = createContext<Shown>([])

/** Shows a short message at the edge of the screen: an item found, a quest done. */
export const useNotice = () => useContext(NoticeContext)

export interface NoticesProps {
    children?: ReactNode
    /** How many show at once. A new one takes the place of the oldest. Default 3. */
    most?: number
    /** The edge they stand at, over everything. `"own"` leaves it to a `NoticeList` in your layout. Default `"top"`. */
    place?: "top" | "bottom" | "own"
}

/** Goes inside the `GameScreen`, around what calls `useNotice`. */
export function Notices({ children, most = 3, place = "top" }: NoticesProps) {
    const [shown, setShown] = useState<Shown>([])
    const next = useRef(0)
    const notify = useCallback((notice: Notice) => {
        const id = next.current++
        setShown((now) => [...now, { ...notice, id }].slice(-most))
        setTimeout(() => setShown((now) => now.filter((one) => one.id !== id)), notice.ms ?? 2600)
    }, [most])
    return (
        <NoticeContext.Provider value={notify}>
            <ShownContext.Provider value={shown}>
                {children}
                {place === "own" || shown.length === 0 ? null : (
                    <OnTop><NoticeList rise={place === "bottom"} style={{ position: "absolute", [place]: 24, left: 0, right: 0 }} /></OnTop>
                )}
            </ShownContext.Provider>
        </NoticeContext.Provider>
    )
}

/** The notices, at a place of your own: inside `<Notices place="own">`, wherever they cover nothing one presses. */
export function NoticeList({ rise = false, style }: { /** They come up from below. */ rise?: boolean; style?: ViewStyle }) {
    const { motion } = useArt()
    const shown = useContext(ShownContext)
    const from = rise ? { ...motion.toast, y: -(motion.toast.y ?? 0) } : motion.toast
    return (
        <View pickingMode="Ignore" style={{ alignItems: "center", ...style }}>
            {shown.map((notice) => <Appear key={notice.id} from={from} pickingMode="Ignore" style={{ [rise ? "marginTop" : "marginBottom"]: 14 }}><NoticeCard {...notice} /></Appear>)}
        </View>
    )
}

/** The message itself, with no timing. */
export function NoticeCard({ title, text, picture, icon, rarity }: Notice) {
    const art = useArt()
    return (
        <View pickingMode="Ignore" style={{ minWidth: 300, flexDirection: "row", alignItems: "center", ...padOf(art.piece("toast"), 12) }}>
            <Art name="toast" />
            {picture !== undefined || icon ? <ItemPicture item={{ name: title, picture, icon }} size={44} tone="fg" style={{ marginRight: 12 }} /> : null}
            <View pickingMode="Ignore">
                <Say as="name" tone={rarity}>{title}</Say>
                {text ? <Say as="small" tone="muted">{text}</Say> : null}
            </View>
            <Ornaments place="toast" />
        </View>
    )
}
