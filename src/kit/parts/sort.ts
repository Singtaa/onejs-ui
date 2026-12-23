export interface SortKey { key: string; down: boolean }

/** Rows by one column. Numbers by size, the rest by letter; equal rows keep their order. */
export function sortRows<Row>(rows: readonly Row[], sort: SortKey | null): readonly Row[] {
    if (sort === null) return rows
    const way = sort.down ? -1 : 1
    const at = (row: Row) => (row as Record<string, unknown>)[sort.key]
    return [...rows].sort((a, b) => {
        const x = at(a), y = at(b)
        if (typeof x === "number" && typeof y === "number") return (x - y) * way
        return String(x) < String(y) ? -way : String(x) > String(y) ? way : 0
    })
}
