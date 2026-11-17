import type {
  ViewportTransform,
  CanvasNode,
  CanvasEdge,
  Point,
  Rect,
} from '@studio/shared-contracts';
import { calculateBezierCurve } from '@studio/shared-contracts';

export interface RenderContextOptions {
  dpr: number;
  width: number;
  height: number;
}

export class Canvas2DRenderer {
  /**
   * Renders background grid with dynamic LOD and sub-pixel snapping
   */
  public static renderGrid(
    ctx: CanvasRenderingContext2D,
    transform: ViewportTransform,
    width: number,
    height: number
  ): void {
    ctx.clearRect(0, 0, width, height);

    const baseGridSize = 24;
    const scaledGridSize = baseGridSize * transform.zoom;

    // Skip grid drawing if zoom is too small to prevent moire pattern / excessive canvas operations
    if (scaledGridSize < 6) return;

    const startX = ((transform.panX % scaledGridSize) + scaledGridSize) % scaledGridSize;
    const startY = ((transform.panY % scaledGridSize) + scaledGridSize) % scaledGridSize;

    ctx.fillStyle = '#27272a'; // Zinc-800 dot color on dark canvas

    const dotRadius = Math.max(1, 1.2 * Math.min(1.5, transform.zoom));

    ctx.beginPath();
    for (let x = startX; x < width; x += scaledGridSize) {
      for (let y = startY; y < height; y += scaledGridSize) {
        ctx.moveTo(x + dotRadius, y);
        ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
      }
    }
    ctx.fill();
  }

  /**
   * Renders visible culled nodes and edges onto the main scene canvas
   */
  public static renderScene(
    ctx: CanvasRenderingContext2D,
    transform: ViewportTransform,
    nodes: Record<string, CanvasNode>,
    edges: Record<string, CanvasEdge>,
    visibleNodeIds: Set<string>,
    selectedNodeIds: Set<string>,
    hoveredNodeId: string | null
  ): void {
    const { width, height } = ctx.canvas;
    ctx.clearRect(0, 0, width, height);

    ctx.save();
    // Apply camera matrix transform
    ctx.translate(transform.panX, transform.panY);
    ctx.scale(transform.zoom, transform.zoom);

    // 1. Render Edges
    for (const edge of Object.values(edges)) {
      const sourceNode = nodes[edge.sourceNodeId];
      const targetNode = nodes[edge.targetNodeId];
      if (!sourceNode || !targetNode) continue;

      // Only skip edge if both endpoints are culled outside viewport
      if (!visibleNodeIds.has(edge.sourceNodeId) && !visibleNodeIds.has(edge.targetNodeId)) {
        continue;
      }

      this.drawEdge(ctx, edge, sourceNode, targetNode);
    }

    // 2. Render Culled Nodes
    for (const nodeId of visibleNodeIds) {
      const node = nodes[nodeId];
      if (!node) continue;

      const isSelected = selectedNodeIds.has(nodeId);
      const isHovered = hoveredNodeId === nodeId;
      this.drawNode(ctx, node, isSelected, isHovered, transform.zoom);
    }

    ctx.restore();
  }

  /**
   * Renders detached gesture overlay (drag phantom, rubber-band marquee, live wire connection)
   * Runs at 60-120fps bypassing React's reconciler completely
   */
  public static renderScratchpad(
    ctx: CanvasRenderingContext2D,
    transform: ViewportTransform,
    dragPositions: Record<string, Point> | null,
    nodes: Record<string, CanvasNode>,
    connectionLine: { source: Point; current: Point } | null,
    marqueeRect: Rect | null
  ): void {
    const { width, height } = ctx.canvas;
    ctx.clearRect(0, 0, width, height);

    ctx.save();
    ctx.translate(transform.panX, transform.panY);
    ctx.scale(transform.zoom, transform.zoom);

    // Draw active drag bounding outlines
    if (dragPositions) {
      ctx.lineWidth = 1.5 / transform.zoom;
      ctx.setLineDash([4 / transform.zoom, 4 / transform.zoom]);
      ctx.strokeStyle = '#6366f1';

      for (const [nodeId, pos] of Object.entries(dragPositions)) {
        const node = nodes[nodeId];
        if (!node) continue;
        ctx.strokeRect(pos.x, pos.y, node.dimension.width, node.dimension.height);
      }
      ctx.setLineDash([]);
    }

    // Draw dynamic rubber-band wire connection
    if (connectionLine) {
      const curve = calculateBezierCurve(connectionLine.source, connectionLine.current);
      ctx.lineWidth = 2.5 / transform.zoom;
      ctx.strokeStyle = '#38bdf8';
      ctx.setLineDash([6 / transform.zoom, 3 / transform.zoom]);

      ctx.beginPath();
      ctx.moveTo(curve.source.x, curve.source.y);
      ctx.bezierCurveTo(curve.cp1.x, curve.cp1.y, curve.cp2.x, curve.cp2.y, curve.target.x, curve.target.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw translucent marquee selection box
    if (marqueeRect) {
      ctx.fillStyle = 'rgba(99, 102, 241, 0.12)';
      ctx.strokeStyle = '#818cf8';
      ctx.lineWidth = 1 / transform.zoom;

      ctx.fillRect(marqueeRect.x, marqueeRect.y, marqueeRect.width, marqueeRect.height);
      ctx.strokeRect(marqueeRect.x, marqueeRect.y, marqueeRect.width, marqueeRect.height);
    }

    ctx.restore();
  }

  private static drawNode(
    ctx: CanvasRenderingContext2D,
    node: CanvasNode,
    isSelected: boolean,
    isHovered: boolean,
    zoom: number
  ): void {
    const { x, y } = node.position;
    const { width, height } = node.dimension;
    const radius = 8;

    // Background Card
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fillStyle = isSelected ? '#1e1b4b' : isHovered ? '#18181b' : '#09090b';
    ctx.fill();

    // Border
    ctx.lineWidth = isSelected ? 2 : 1;
    ctx.strokeStyle = isSelected ? '#818cf8' : isHovered ? '#52525b' : '#27272a';
    ctx.stroke();

    // Node Type Header Pill
    const pillColor = this.getNodeTypeColor(node.type);
    ctx.fillStyle = pillColor;
    ctx.beginPath();
    ctx.roundRect(x + 12, y + 10, 8, 8, 4);
    ctx.fill();

    // Status Indicator
    const statusColor =
      node.status === 'running'
        ? '#38bdf8'
        : node.status === 'success'
        ? '#10b981'
        : node.status === 'failed'
        ? '#ef4444'
        : '#71717a';

    ctx.fillStyle = statusColor;
    ctx.beginPath();
    ctx.arc(x + width - 16, y + 14, 4, 0, Math.PI * 2);
    ctx.fill();

    // Skip small text rendering if zoomed out very far (LOD optimization)
    if (zoom > 0.35) {
      ctx.font = '600 12px Inter, system-ui, sans-serif';
      ctx.fillStyle = '#f4f4f5';
      ctx.fillText(node.title, x + 28, y + 18, width - 50);

      ctx.font = '10px Inter, system-ui, sans-serif';
      ctx.fillStyle = '#a1a1aa';
      ctx.fillText(node.type.toUpperCase().replace('_', ' '), x + 12, y + 36);
    }

    // Port Handles
    ctx.fillStyle = '#6366f1';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;

    // Output port (right side)
    ctx.beginPath();
    ctx.arc(x + width, y + height / 2, isHovered ? 6 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Input port (left side)
    ctx.beginPath();
    ctx.arc(x, y + height / 2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Visual connect affordance on hover
    if (isHovered) {
      // Pulsing halo around output handle
      ctx.beginPath();
      ctx.arc(x + width, y + height / 2, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(99, 102, 241, 0.25)';
      ctx.fill();
      ctx.strokeStyle = '#a5b4fc';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Tooltip badge "Drag to connect"
      if (zoom > 0.5) {
        ctx.font = '500 10px Inter, system-ui, sans-serif';
        const label = 'Drag to connect →';
        const textWidth = ctx.measureText(label).width;
        ctx.fillStyle = 'rgba(24, 24, 27, 0.92)';
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(x + width + 14, y + height / 2 - 11, textWidth + 14, 22, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#e0e7ff';
        ctx.fillText(label, x + width + 21, y + height / 2 + 3);
      }
    }
  }

  private static drawEdge(
    ctx: CanvasRenderingContext2D,
    edge: CanvasEdge,
    sourceNode: CanvasNode,
    targetNode: CanvasNode
  ): void {
    const sourcePt = {
      x: sourceNode.position.x + sourceNode.dimension.width,
      y: sourceNode.position.y + sourceNode.dimension.height / 2,
    };
    const targetPt = {
      x: targetNode.position.x,
      y: targetNode.position.y + targetNode.dimension.height / 2,
    };

    const curve = calculateBezierCurve(sourcePt, targetPt);

    ctx.beginPath();
    ctx.moveTo(curve.source.x, curve.source.y);
    ctx.bezierCurveTo(curve.cp1.x, curve.cp1.y, curve.cp2.x, curve.cp2.y, curve.target.x, curve.target.y);

    ctx.strokeStyle = edge.color || '#6366f1';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Arrowhead marker
    const arrowLength = 8;
    const arrowAngle = Math.PI / 6;
    const angle = Math.atan2(curve.target.y - curve.cp2.y, curve.target.x - curve.cp2.x);

    ctx.fillStyle = edge.color || '#6366f1';
    ctx.beginPath();
    ctx.moveTo(curve.target.x, curve.target.y);
    ctx.lineTo(
      curve.target.x - arrowLength * Math.cos(angle - arrowAngle),
      curve.target.y - arrowLength * Math.sin(angle - arrowAngle)
    );
    ctx.lineTo(
      curve.target.x - arrowLength * Math.cos(angle + arrowAngle),
      curve.target.y - arrowLength * Math.sin(angle + arrowAngle)
    );
    ctx.closePath();
    ctx.fill();
  }

  private static getNodeTypeColor(type: CanvasNode['type']): string {
    switch (type) {
      case 'trigger':
        return '#f59e0b'; // Amber
      case 'decision':
        return '#8b5cf6'; // Purple
      case 'mfe_container':
        return '#ec4899'; // Pink
      case 'database_query':
        return '#06b6d4'; // Cyan
      case 'api_gateway':
        return '#10b981'; // Emerald
      case 'workflow_step':
      default:
        return '#6366f1'; // Indigo
    }
  }
}
