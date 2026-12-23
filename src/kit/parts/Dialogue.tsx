import { View, type Texture, type ViewStyle } from "onejs-react"
import { Panel } from "./Panel"
import { Portrait } from "./UnitFrame"
import { KitButton } from "./KitButton"
import { ListRow } from "./List"
import { Say } from "./Say"
import { useTyping } from "./Popup"

export interface DialogueProps {
    speaker: string
    picture?: string | Texture
    text: string
    /** What the player can answer. With none, one button goes on. */
    choices?: readonly { label: string; onClick: () => void; disabled?: boolean }[]
    onNext?: () => void
    next?: string
    width?: number
    style?: ViewStyle
}

/** Someone speaking, and what the player can say back. A press shows the rest of the line at once. */
export function Dialogue({ speaker, picture, text, choices, onNext, next = "Next", width = 860, style }: DialogueProps) {
    const { shown, finished, finish } = useTyping(text)
    return (
        <Panel onClick={finished ? undefined : finish} style={{ width, flexDirection: "row", ...style }}>
            <Portrait picture={picture} size={128} />
            <View style={{ flexGrow: 1, flexShrink: 1, marginLeft: 20 }}>
                <Say as="name" tone="accent">{speaker}</Say>
                <View pickingMode="Ignore" style={{ marginTop: 6, minHeight: 76 }}><Say as="body">{shown}</Say></View>
                {!finished ? null : choices?.length
                    ? choices.map((choice) => <ListRow key={choice.label} icon="right" disabled={choice.disabled} onClick={choice.onClick}>{choice.label}</ListRow>)
                    : onNext ? <KitButton intent="primary" size="sm" onClick={onNext} style={{ alignSelf: "flex-end" }}>{next}</KitButton> : null}
            </View>
        </Panel>
    )
}
