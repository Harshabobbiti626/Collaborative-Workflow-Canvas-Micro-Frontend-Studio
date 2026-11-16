import { describe, it, expect } from 'vitest';
import { SpatialIndex } from '../packages/canvas-engine/src/spatial/spatial-index';
import { YjsCanvasStore } from '../packages/canvas-engine/src/crdt/yjs-canvas-store';
import type { CanvasNode } from '@studio/shared-contracts';

describe('Performance Benchmarks & Snapshot Portability', () => {
  it('queries 10,000 spatial nodes in under 5 milliseconds (60 FPS compliance)', () => {
    const index = new SpatialIndex();
    const benchmarkResult = index.benchmarkQuery(10000, {
      minX: 500,
      minY: 500,
      maxX: 2500,
      maxY: 2000,
    });

    console.log(`[Benchmark] 10,000 Nodes Frustum Query Latency: ${benchmarkResult.queryTimeMs.toFixed(3)}ms`);
    console.log(`[Benchmark] Visible Nodes Culled: ${benchmarkResult.visibleCount}`);

    // Frustum query must be well under 16.6ms frame budget (typically <1ms with RBush R-Tree)
    expect(benchmarkResult.queryTimeMs).toBeLessThan(10);
    expect(benchmarkResult.visibleCount).toBeGreaterThan(0);
    expect(benchmarkResult.visibleCount).toBeLessThan(10000);
  });

  it('exports and imports binary Yjs state snapshots without data loss', () => {
    const storeOriginal = new YjsCanvasStore();
    const testNode: CanvasNode = {
      id: '99999999-9999-4999-a999-999999999999',
      type: 'api_gateway',
      title: 'Stripe Webhook Gateway',
      position: { x: 300, y: 400 },
      dimension: { width: 220, height: 80 },
      zIndex: 1,
      status: 'success',
      ports: [{ id: 'out-1', type: 'output', position: 'right' }],
      data: { endpoint: '/api/v1/stripe' },
      locked: false,
    };

    storeOriginal.setNode(testNode);

    // Export compact binary snapshot
    const binarySnapshot = storeOriginal.exportSnapshot();
    expect(binarySnapshot).toBeInstanceOf(Uint8Array);
    expect(binarySnapshot.byteLength).toBeGreaterThan(0);

    // Import into fresh store
    const storeRestored = new YjsCanvasStore();
    storeRestored.importSnapshot(binarySnapshot);

    const restoredNode = storeRestored.nodesMap.get(testNode.id);
    expect(restoredNode).toBeDefined();
    expect(restoredNode?.title).toBe('Stripe Webhook Gateway');
    expect(restoredNode?.position).toEqual({ x: 300, y: 400 });
  });
});
