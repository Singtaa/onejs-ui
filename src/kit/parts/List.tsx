import { useMemo, useState, type ReactNode } from "react"
import { View, type PointerEventData, type ViewStyle } from "onejs-react"
import { useArt } from "../art"
import { Icon, type IconName } from "../icons"
import { Press } from "./Press"
import { Say } from "./Say"
import { ScrollArea } from "./ScrollArea"
import { sortRows, type SortKey } from "./sort"

export interface ListRowProps {
    icon?: IconName
    selected?: boolean
    disabled?: boolean
    onClick?: (e: PointerEventData) => void
    /** At the right end. */
    end?: ReactNode
    style?: ViewStyle
    /** Words, or parts of your own. */
    children?: ReactNode
}

/** One line in a list. */
export function ListRow({ icon, selected = false, disabled, onClick, end, style, children }: ListRowProps) {
    const { metrics } = useArt()
    const tone = disabled ? "muted" : selected ? "onSelected" : "onInset"
    return (
        <Press art="row" still selected={selected} disabled={disabled} onClick={onClick} style={{ minHeight: metrics.row, paddingLeft: 12, paddingRight: 12, justifyContent: "flex-start", ...style }}>
            {icon ? <Icon name={icon} size={22} tone={tone} style={{ marginRight: 10 }} /> : null}
            {typeof children === "string" ? <Say tone={tone}>{children}</Say> : children}
            <View pickingMode="Ignore" style={{ flexGrow: 1 }} />
            {typeof end === "string" || typeof end === "number" ? <Say as="number" tone={tone}>{end}</Say> : end}
        </Press>
    )
}

export interface TableColumn<Row> {
    key: string & keyof Row
    label: string
    /** A share of the width. Default 1. */
    grow?: number
    align?: "left" | "right" | "center"
    sort?: boolean
    render?: (row: Row) => ReactNode
}

export interface TableProps<Row extends { id: string }> {
    columns: readonly TableColumn<Row>[]
    rows: readonly Row[]
    selected?: string
    onSelect?: (id: string) => void
    height?: number
    style?: ViewStyle
}

/** Rows and columns: a scoreboard, a server list. Press a heading to sort by it. */
export function Table<Row extends { id: string }>({ columns, rows, selected, onSelect, height, style }: TableProps<Row>) {
    const { metrics } = useArt()
    const [sort, setSort] = useState<SortKey | null>(null)
    const sorted = useMemo(() => sortRows(rows, sort), [rows, sort])
    const cell = (column: TableColumn<Row>): ViewStyle => ({ flexGrow: column.grow ?? 1, flexShrink: 1, flexBasis: 0, flexDirection: "row", alignItems: "center", justifyContent: column.align === "right" ? "flex-end" : column.align === "center" ? "center" : "flex-start" })
    return (
        <View style={{ flexGrow: height === undefined ? 1 : 0, flexShrink: 1, height, ...style }}>
            <View style={{ flexDirection: "row", paddingLeft: 12, paddingRight: 12, flexShrink: 0 }}>
                {columns.map((column) => (
                    <View key={column.key} style={cell(column)}>
                        {column.sort ? (
                            <Press art="row" still onClick={() => setSort((now) => ({ key: column.key, down: now?.key === column.key ? !now.down : true }))} style={{ height: 32, marginLeft: -4, marginRight: -4, paddingLeft: 4, paddingRight: 4 }}>
                                <Say as="small" tone={sort?.key === column.key ? "accent" : "muted"}>{column.label}</Say>
                                {sort?.key === column.key ? <Icon name={sort.down ? "down" : "up"} size={14} tone="accent" style={{ marginLeft: 4 }} /> : null}
                            </Press>
                        ) : <Say as="small" tone="muted" style={{ height: 32 }}>{column.label}</Say>}
                    </View>
                ))}
            </View>
            <ScrollArea>
                {sorted.map((row) => (
                    <Press key={row.id} art="row" still selected={row.id === selected} onClick={onSelect ? () => onSelect(row.id) : undefined} style={{ minHeight: metrics.row, paddingLeft: 12, paddingRight: 12 }}>
                        {columns.map((column) => (
                            <View key={column.key} pickingMode="Ignore" style={cell(column)}>
                                {column.render ? column.render(row) : <Say as={typeof row[column.key] === "number" ? "number" : "label"} tone={row.id === selected ? "onSelected" : "onInset"}>{String(row[column.key])}</Say>}
                            </View>
                        ))}
                    </Press>
                ))}
            </ScrollArea>
        </View>
    )
}
