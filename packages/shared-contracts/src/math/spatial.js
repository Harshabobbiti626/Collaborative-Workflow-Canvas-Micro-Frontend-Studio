/**
 * Spatial & Matrix Geometry for High-Performance Canvas Manipulation
 */
/**
 * Converts screen/pointer coordinates into world coordinates given current camera transform
 */
export function screenToWorld(screenPoint, transform) {
    return {
        x: (screenPoint.x - transform.panX) / transform.zoom,
        y: (screenPoint.y - transform.panY) / transform.zoom,
    };
}
/**
 * Converts world coordinates into viewport screen coordinates
 */
export function worldToScreen(worldPoint, transform) {
    return {
        x: worldPoint.x * transform.zoom + transform.panX,
        y: worldPoint.y * transform.zoom + transform.panY,
    };
}
/**
 * Calculates axis-aligned bounding box from a Rect
 */
export function rectToBoundingBox(rect) {
    return {
        minX: rect.x,
        minY: rect.y,
        maxX: rect.x + rect.width,
        maxY: rect.y + rect.height,
    };
}
/**
 * Checks if two bounding boxes intersect
 */
export function doBoxesIntersect(a, b) {
    return a.minX <= b.maxX && a.maxX >= b.minX && a.minY <= b.maxY && a.maxY >= b.minY;
}
/**
 * Checks if point is inside a rect
 */
export function isPointInRect(point, rect) {
    return (point.x >= rect.x &&
        point.x <= rect.x + rect.width &&
        point.y >= rect.y &&
        point.y <= rect.y + rect.height);
}
/**
 * Calculates cubic bezier control points for smooth edge routing
 */
export function calculateBezierCurve(source, target) {
    const dx = Math.abs(target.x - source.x);
    const offset = Math.max(dx * 0.5, 40);
    return {
        source,
        cp1: { x: source.x + offset, y: source.y },
        cp2: { x: target.x - offset, y: target.y },
        target,
    };
}
//# sourceMappingURL=spatial.js.map