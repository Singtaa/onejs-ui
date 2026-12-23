import { View, type ViewStyle } from "onejs-react"
import { Art, useArt } from "../art"
import { Icon } from "../icons"
import { Say } from "./Say"

export interface TaskStep {
    text: string
    have?: number
    need?: number
    done?: boolean
}

export interface Task {
    id: string
    title: string
    steps: readonly TaskStep[]
}

const isDone = (step: TaskStep) => step.done ?? (step.need !== undefined && (step.have ?? 0) >= step.need)

/** Quests and their steps, ticked off as they are done. */
export function TaskList({ tasks, style }: { tasks: readonly Task[]; style?: ViewStyle }) {
    return (
        <View pickingMode="Ignore" style={style}>
            {tasks.map((task, i) => (
                <View key={task.id} pickingMode="Ignore" style={{ marginTop: i === 0 ? 0 : 16 }}>
                    <Say as="name" tone={task.steps.every(isDone) ? "gain" : undefined}>{task.title}</Say>
                    {task.steps.map((step) => <StepLine key={step.text} step={step} />)}
                </View>
            ))}
        </View>
    )
}

function StepLine({ step }: { step: TaskStep }) {
    const done = isDone(step)
    const drawn = useArt().has("checkbox")
    return (
        <View pickingMode="Ignore" style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}>
            <View pickingMode="Ignore" style={{ width: 20, height: 20, marginRight: 10, flexShrink: 0, alignItems: "center", justifyContent: "center" }}>
                <Art name={done ? "checkboxOn" : "checkbox"} />
                {done && !drawn ? <Icon name="check" size={16} tone="onSelected" /> : null}
            </View>
            <Say tone={done ? "muted" : undefined} style={{ flexShrink: 1, whiteSpace: "normal" }}>{step.text}</Say>
            {step.need === undefined ? null : <Say as="number" tone={done ? "gain" : "muted"} style={{ marginLeft: 8 }}>{`${Math.min(step.have ?? 0, step.need)} / ${step.need}`}</Say>}
        </View>
    )
}
