import { useEffect, useRef } from "react"
import { View, type Texture, type ViewStyle } from "onejs-react"
import { focusElement, focusFirstIn } from "../../foundation/focus"
import { useDismiss } from "../../foundation/overlay"
import { useActivation } from "../../utils/useActivation"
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

/** Someone speaking, and what the player can say back. A press shows the rest of the line at once, and Escape goes on where there is only one answer. */
export function Dialogue({ speaker, picture, text, choices, onNext, next = "Next", width = 860, style }: DialogueProps) {
    const { shown, finished, finish } = useTyping(text)
    const box = useRef<any>(null)
    const answers = useRef<any>(null)
    const keys = useActivation(finish, finished)
    useDismiss(box, choices?.length ? undefined : onNext, { outsidePress: false })
    // Holds the focus while the line is typed, then hands it to the first answer. A frame later, so the
    // key that finished the line does not answer it too.
    useEffect(() => {
        const frame = requestAnimationFrame(() => { if (finished) focusFirstIn(answers.current); else focusElement(box.current) })
        return () => cancelAnimationFrame(frame)
    }, [finished, text])
    return (
        <Panel ref={box} focusable={!finished} {...keys} onClick={finished ? undefined : finish} style={{ width, flexDirection: "row", ...style }}>
            <Portrait picture={picture} size={128} />
            <View style={{ flexGrow: 1, flexShrink: 1, marginLeft: 20 }}>
                <Say as="name" tone="accent">{speaker}</Say>
                <View pickingMode="Ignore" style={{ marginTop: 6, minHeight: 76 }}><Say as="body">{shown}</Say></View>
                {!finished ? null : (
                    <View ref={answers}>
                        {choices?.length
                            ? choices.map((choice) => <ListRow key={choice.label} icon="right" disabled={choice.disabled} onClick={choice.onClick}>{choice.label}</ListRow>)
                            : onNext ? <KitButton intent="primary" size="sm" onClick={onNext} style={{ alignSelf: "flex-end" }}>{next}</KitButton> : null}
                    </View>
                )}
            </View>
        </Panel>
    )
}
