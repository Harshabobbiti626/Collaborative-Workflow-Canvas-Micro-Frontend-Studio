import RBush from 'rbush';
import type { CanvasNode, BoundingBox } from '@studio/shared-contracts';

export interface SpatialNodeItem {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  id: string;
}

/**
 * Spatial Index Engine powered by RBush (R-Tree)
 * Allows querying 10,000+ nodes in <1ms for 60 FPS viewport culling
 */
export class SpatialIndex {
  private tree: RBush<SpatialNodeItem>;
  private itemMap: Map<string, SpatialNodeItem> = new Map();

  constructor() {
    this.tree = new RBush<SpatialNodeItem>();
  }

  public insert(node: CanvasNode): void {
    const item: SpatialNodeItem = {
      minX: node.position.x,
      minY: node.position.y,
      maxX: node.position.x + node.dimension.width,
      maxY: node.position.y + node.dimension.height,
      id: node.id,
    };
    this.itemMap.set(node.id, item);
    this.tree.insert(item);
  }

  public update(node: CanvasNode): void {
    this.remove(node.id);
    this.insert(node);
  }

  public remove(nodeId: string): void {
    const existing = this.itemMap.get(nodeId);
    if (existing) {
      this.tree.remove(existing);
      this.itemMap.delete(nodeId);
    }
  }

  public bulkLoad(nodes: CanvasNode[]): void {
    this.clear();
    const items: SpatialNodeItem[] = nodes.map((node) => ({
      minX: node.position.x,
      minY: node.position.y,
      maxX: node.position.x + node.dimension.width,
      maxY: node.position.y + node.dimension.height,
      id: node.id,
    }));

    for (const item of items) {
      this.itemMap.set(item.id, item);
    }
    this.tree.load(items);
  }

  /**
   * Returns list of node IDs that intersect with the given camera viewport bounding box
   */
  public searchViewport(viewportBox: BoundingBox): string[] {
    const results = this.tree.search(viewportBox);
    return results.map((r) => r.id);
  }

  /**
   * Benchmark utility: Generates N distributed nodes and measures spatial query latency
   */
  public benchmarkQuery(nodeCount: number, viewportBox: BoundingBox): { queryTimeMs: number; visibleCount: number } {
    const generated: CanvasNode[] = [];
    const gridSize = Math.ceil(Math.sqrt(nodeCount));

    for (let i = 0; i < nodeCount; i++) {
      generated.push({
        id: `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`,
        type: 'workflow_step',
        title: `Benchmark Node ${i}`,
        position: { x: (i % gridSize) * 400, y: Math.floor(i / gridSize) * 200 },
        dimension: { width: 220, height: 80 },
        zIndex: 0,
        status: 'idle',
        ports: [],
        data: {},
        locked: false,
      });
    }

    this.bulkLoad(generated);

    const start = performance.now();
    const visibleIds = this.searchViewport(viewportBox);
    const duration = performance.now() - start;

    return {
      queryTimeMs: duration,
      visibleCount: visibleIds.length,
    };
  }

  public clear(): void {
    this.tree.clear();
    this.itemMap.clear();
  }

  public size(): number {
    return this.itemMap.size;
  }
}
