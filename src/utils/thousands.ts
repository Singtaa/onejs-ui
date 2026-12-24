/** A number with its commas: `1,250`. OneJS's script engine in Unity has no `Intl`, so `toLocaleString` leaves them out there. */
export function thousands(value: number): string {
    const [whole, rest] = String(Math.round(value * 1000) / 1000).split(".")
    const grouped = whole!.replace(/\B(?=(\d{3})+$)/g, ",")
    return rest ? `${grouped}.${rest}` : grouped
}
