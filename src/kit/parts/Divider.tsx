import { View, type ViewStyle } from "onejs-react"

import { Art, useArt } from "../art"
import styles from "./parts.module.uss"

/** A line across. */
export function Divider({ style }: { style?: ViewStyle }) {
    const drawn = useArt().has("divider")
    return <View pickingMode="Ignore" className={drawn ? styles.dividerArt : styles.divider} style={style}>{drawn ? <Art name="divider" /> : null}</View>
}
