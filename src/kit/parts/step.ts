/** The nearest step to `value` counted from `min`, inside the range, without 0.30000000000000004. */
export function stepTo(value: number, min: number, max: number, step: number): number {
    const snapped = step > 0 ? min + Math.round((value - min) / step) * step : value
    return Number(Math.min(max, Math.max(min, snapped)).toFixed(6))
}
