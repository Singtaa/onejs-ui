declare const CS: any

/**
 * Moves an element without a render, for something that changes every frame.
 * A style set on an element directly takes Unity's own structs, not the plain
 * numbers a `style` prop does.
 */
export function moveElement(element: any, to: { x?: number; y?: number; scale?: number; rotate?: number; opacity?: number }): void {
    const style = element?.style
    if (!style) return
    const U = CS.UnityEngine.UIElements
    if (to.x !== undefined || to.y !== undefined) {
        style.translate = new U.StyleTranslate(new U.Translate(new U.Length(to.x ?? 0), new U.Length(to.y ?? 0)))
    }
    if (to.scale !== undefined) style.scale = new U.StyleScale(new U.Scale(new CS.UnityEngine.Vector3(to.scale, to.scale, 1)))
    if (to.rotate !== undefined) style.rotate = new U.StyleRotate(new U.Rotate(U.Angle.Degrees(to.rotate)))
    if (to.opacity !== undefined) style.opacity = to.opacity
}

/** The size of a background picture that repeats. The `style` prop has no word for it. */
export function repeatEvery(element: any, width: number, height: number): void {
    if (!element?.style) return
    const U = CS.UnityEngine.UIElements
    element.style.backgroundSize = new U.StyleBackgroundSize(new U.BackgroundSize(new U.Length(width), new U.Length(height)))
}
