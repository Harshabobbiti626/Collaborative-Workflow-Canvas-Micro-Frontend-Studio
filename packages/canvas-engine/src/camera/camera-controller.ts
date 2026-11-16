import {
  type Point,
  type ViewportTransform,
  type BoundingBox,
  screenToWorld,
  worldToScreen,
} from '@studio/shared-contracts';

export interface CameraOptions {
  minZoom?: number;
  maxZoom?: number;
  zoomSpeed?: number;
}

export class CameraController {
  private panX: number = 0;
  private panY: number = 0;
  private zoom: number = 1.0;

  private minZoom: number;
  private maxZoom: number;
  private zoomSpeed: number;

  constructor(options: CameraOptions = {}) {
    this.minZoom = options.minZoom ?? 0.05;
    this.maxZoom = options.maxZoom ?? 4.0;
    this.zoomSpeed = options.zoomSpeed ?? 0.0015;
  }

  public getTransform(): ViewportTransform {
    return {
      panX: this.panX,
      panY: this.panY,
      zoom: this.zoom,
    };
  }

  public setTransform(transform: ViewportTransform): void {
    this.panX = transform.panX;
    this.panY = transform.panY;
    this.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, transform.zoom));
  }

  public panBy(deltaX: number, deltaY: number): void {
    this.panX += deltaX;
    this.panY += deltaY;
  }

  /**
   * Zooms in/out anchored around a specific screen coordinate (cursor position)
   */
  public zoomAtPoint(screenPoint: Point, deltaZoom: number): void {
    const oldZoom = this.zoom;
    const factor = Math.exp(-deltaZoom * this.zoomSpeed);
    const newZoom = Math.max(this.minZoom, Math.min(this.maxZoom, oldZoom * factor));

    if (newZoom === oldZoom) return;

    // Anchor: world coordinate under cursor remains identical before and after zoom
    const worldPointBefore = screenToWorld(screenPoint, {
      panX: this.panX,
      panY: this.panY,
      zoom: oldZoom,
    });

    this.zoom = newZoom;
    this.panX = screenPoint.x - worldPointBefore.x * newZoom;
    this.panY = screenPoint.y - worldPointBefore.y * newZoom;
  }

  public screenToWorld(point: Point): Point {
    return screenToWorld(point, this.getTransform());
  }

  public worldToScreen(point: Point): Point {
    return worldToScreen(point, this.getTransform());
  }

  /**
   * Computes the world-space bounding box currently visible in viewport
   */
  public getVisibleWorldBounds(viewportWidth: number, viewportHeight: number): BoundingBox {
    const topLeft = this.screenToWorld({ x: 0, y: 0 });
    const bottomRight = this.screenToWorld({ x: viewportWidth, y: viewportHeight });

    return {
      minX: Math.min(topLeft.x, bottomRight.x),
      minY: Math.min(topLeft.y, bottomRight.y),
      maxX: Math.max(topLeft.x, bottomRight.x),
      maxY: Math.max(topLeft.y, bottomRight.y),
    };
  }

  public reset(): void {
    this.panX = 0;
    this.panY = 0;
    this.zoom = 1.0;
  }
}
