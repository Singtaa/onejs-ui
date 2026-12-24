import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react"
import { View, type Texture } from "onejs-react"
import { Appear, Art, Ornaments, padOf, useArt } from "../art"
import type { IconName } from "../icons"
import { ItemPicture } from "../items/ItemPicture"
import type { Rarity } from "../items/types"
import { OnTop } from "../screen"
import { Say } from "./Say"

export interface Notice { title: string; text?: string; picture?: string | Texture; icon?: IconName; rarity?: Rarity; ms?: number }

const NoticeContext = createContext<(notice: Notice) => void>(() => {})

/** Shows a short message at the edge of the screen: an item found, a quest done. */
export const useNotice = () => useContext(NoticeContext)

/** Goes inside the `GameScreen`, around what calls `useNotice`. */
export function Notices({ children, most = 3, place = "top" }: { children?: ReactNode; most?: number; place?: "top" | "bottom" }) {
    const { motion } = useArt()
    const [shown, setShown] = useState<(Notice & { id: number })[]>([])
    const next = useRef(0)
    const notify = useCallback((notice: Notice) => {
        const id = next.current++
        setShown((now) => [...now, { ...notice, id }].slice(-most))
        setTimeout(() => setShown((now) => now.filter((one) => one.id !== id)), notice.ms ?? 2600)
    }, [most])
    return (
        <NoticeContext.Provider value={notify}>
            {children}
            {shown.length === 0 ? null : (
                <OnTop>
                    <View pickingMode="Ignore" style={{ position: "absolute", [place]: 24, left: 0, right: 0, alignItems: "center" }}>
                        {shown.map((notice) => <Appear key={notice.id} from={place === "top" ? motion.toast : { ...motion.toast, y: -(motion.toast.y ?? 0) }} pickingMode="Ignore" style={{ [place === "top" ? "marginBottom" : "marginTop"]: 14 }}><NoticeCard {...notice} /></Appear>)}
                    </View>
                </OnTop>
            )}
        </NoticeContext.Provider>
    )
}

/** The message itself, for a place of your own. */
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
