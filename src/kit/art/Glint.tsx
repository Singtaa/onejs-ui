import { useEffect, useRef, useState } from "react"
import { View } from "onejs-react"
import { useArt } from "./context"
import { eased } from "./motion"
import { moveElement } from "./move"
import { sides, type Sides } from "./types"
import styles from "./Art.module.uss"

/** The theme's light, once across the part it is in, each time `play` changes and is not 0. Nothing without a `glint` piece. `within` keeps it that far inside the part's box. */
export function Glint({ play, within }: { play: number; within?: Sides }) {
    const art = useArt()
    const picture = art.picture(art.piece("glint")?.image)
    const box = useRef<any>(null)
    const light = useRef<any>(null)
    const [lit, setLit] = useState(false)
    const [size, setSize] = useState({ width: 0, height: 0 })
    const { ms, ease } = art.motion.glint
    // As tall as the part, and as wide as its own shape makes it.
    const width = picture === undefined ? 0 : size.height * (picture as any).width / (picture as any).height
    useEffect(() => { setLit(play !== 0) }, [play])
    useEffect(() => {
        if (!lit || !(width > 0)) return
        let frame = 0
        const start = performance.now()
        const step = () => {
            const t = Math.min(1, (performance.now() - start) / ms)
            moveElement(light.current, { x: -width + eased(ease, t) * (size.width + width) })
            if (t < 1) frame = requestAnimationFrame(step)
            else setLit(false)
        }
        step()
        return () => cancelAnimationFrame(frame)
    }, [lit, play, width, size.width, ms, ease])
    if (picture === undefined) return null
    const [top, right, bottom, left] = sides(within)
    return (
        <View ref={box} pickingMode="Ignore" className={styles.layer} onGeometryChanged={(e) => { const { width, height } = e.newRect; if (e.target === e.currentTarget) setSize({ width, height }) }} style={{ top, right, bottom, left, overflow: "hidden" }}>
            {lit && width > 0 ? <View ref={light} pickingMode="Ignore" style={{ position: "absolute", left: 0, top: 0, width, height: size.height, translate: [-width, 0], backgroundImage: picture }} /> : null}
        </View>
    )
}
