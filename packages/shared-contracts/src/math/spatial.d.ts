/**
 * Spatial & Matrix Geometry for High-Performance Canvas Manipulation
 */
export interface Point {
    x: number;
    y: number;
}
export interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
}
export interface BoundingBox {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
}
export interface ViewportTransform {
    panX: number;
    panY: number;
    zoom: number;
}
/**
 * Converts screen/pointer coordinates into world coordinates given current camera transform
 */
export declare function screenToWorld(screenPoint: Point, transform: ViewportTransform): Point;
/**
 * Converts world coordinates into viewport screen coordinates
 */
export declare function worldToScreen(worldPoint: Point, transform: ViewportTransform): Point;
/**
 * Calculates axis-aligned bounding box from a Rect
 */
export declare function rectToBoundingBox(rect: Rect): BoundingBox;
/**
 * Checks if two bounding boxes intersect
 */
export declare function doBoxesIntersect(a: BoundingBox, b: BoundingBox): boolean;
/**
 * Checks if point is inside a rect
 */
export declare function isPointInRect(point: Point, rect: Rect): boolean;
/**
 * Calculates cubic bezier control points for smooth edge routing
 */
export declare function calculateBezierCurve(source: Point, target: Point): {
    source: Point;
    cp1: Point;
    cp2: Point;
    target: Point;
};
//# sourceMappingURL=spatial.d.ts.map