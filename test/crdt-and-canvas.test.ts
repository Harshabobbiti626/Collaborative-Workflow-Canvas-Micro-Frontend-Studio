import { describe, it, expect, beforeEach } from 'vitest';
import * as Y from 'yjs';
import { YjsCanvasStore } from '../packages/canvas-engine/src/crdt/yjs-canvas-store';
import { SpatialIndex } from '../packages/canvas-engine/src/spatial/spatial-index';
import type { CanvasNode } from '@studio/shared-contracts';

describe('Yjs CRDT Canvas Store & Scoped UndoManager', () => {
  let docA: Y.Doc;
  let docB: Y.Doc;
  let storeA: YjsCanvasStore;
  let storeB: YjsCanvasStore;

  beforeEach(() => {
    docA = new Y.Doc();
    docB = new Y.Doc();

    // Wire simulated peer sync between Doc A and Doc B
    docA.on('update', (update) => {
      Y.applyUpdate(docB, update, 'PEER_SYNC');
    });
    docB.on('update', (update) => {
      Y.applyUpdate(docA, update, 'PEER_SYNC');
    });

    storeA = new YjsCanvasStore(docA);
    storeB = new YjsCanvasStore(docB);
  });

  it('synchronizes node creation deterministically between peers', () => {
    const node1: CanvasNode = {
      id: '11111111-1111-4111-a111-111111111111',
      type: 'workflow_step',
      title: 'Database Query',
      position: { x: 100, y: 150 },
      dimension: { width: 200, height: 80 },
      zIndex: 0,
      status: 'idle',
      ports: [],
      data: {},
      locked: false,
    };

    storeA.setNode(node1);

    // Assert Peer B received the exact same node
    const peerNode = storeB.nodesMap.get(node1.id);
    expect(peerNode).toBeDefined();
    expect(peerNode?.title).toBe('Database Query');
    expect(peerNode?.position).toEqual({ x: 100, y: 150 });
  });

  it('preserves concurrent peer edits when local client executes undo (Scoped Undo Isolation)', () => {
    const nodeA: CanvasNode = {
      id: '11111111-1111-4111-a111-111111111111',
      type: 'workflow_step',
      title: 'Original Node A',
      position: { x: 0, y: 0 },
      dimension: { width: 100, height: 50 },
      zIndex: 0,
      status: 'idle',
      ports: [],
      data: {},
      locked: false,
    };

    const nodeB: CanvasNode = {
      id: '22222222-2222-4222-a222-222222222222',
      type: 'workflow_step',
      title: 'Original Node B',
      position: { x: 0, y: 0 },
      dimension: { width: 100, height: 50 },
      zIndex: 0,
      status: 'idle',
      ports: [],
      data: {},
      locked: false,
    };

    // Seed initial nodes under untracked INIT origin so initial state isn't part of mutation undo
    storeA.setNode(nodeA, 'INIT');
    storeA.setNode(nodeB, 'INIT');
    storeA.stopCapturing();

    // Client A moves Node A
    storeA.updateNodePosition(nodeA.id, 500, 500);
    storeA.stopCapturing();
    expect(storeB.nodesMap.get(nodeA.id)?.position).toEqual({ x: 500, y: 500 });

    // Client B concurrently modifies Node B
    storeB.updateNodePosition(nodeB.id, 800, 800);
    storeB.stopCapturing();
    expect(storeA.nodesMap.get(nodeB.id)?.position).toEqual({ x: 800, y: 800 });

    // Client A hits "Undo"
    expect(storeA.canUndo()).toBe(true);
    storeA.undo();

    // Node A on both clients must revert back to initial (0, 0)
    expect(storeA.nodesMap.get(nodeA.id)?.position).toEqual({ x: 0, y: 0 });
    expect(storeB.nodesMap.get(nodeA.id)?.position).toEqual({ x: 0, y: 0 });

    // CRITICAL RECTIFICATION: Node B modified by Peer B must REMAIN at (800, 800) and NOT be clobbered!
    expect(storeA.nodesMap.get(nodeB.id)?.position).toEqual({ x: 800, y: 800 });
    expect(storeB.nodesMap.get(nodeB.id)?.position).toEqual({ x: 800, y: 800 });
  });
});

describe('Spatial Index & Frustum Culling', () => {
  it('culls out-of-viewport nodes with O(log N) efficiency', () => {
    const spatialIndex = new SpatialIndex();
    const testNodes: CanvasNode[] = [];

    // Create a 10x10 grid of 100 nodes spaced across 10,000 x 10,000 canvas
    for (let i = 0; i < 100; i++) {
      testNodes.push({
        id: `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`,
        type: 'workflow_step',
        title: `Node ${i}`,
        position: { x: (i % 10) * 1000, y: Math.floor(i / 10) * 1000 },
        dimension: { width: 200, height: 80 },
        zIndex: 0,
        status: 'idle',
        ports: [],
        data: {},
        locked: false,
      });
    }

    spatialIndex.bulkLoad(testNodes);
    expect(spatialIndex.size()).toBe(100);

    // Viewport camera is looking at rectangle [0, 0] to [1500, 1500]
    const visibleIds = spatialIndex.searchViewport({
      minX: 0,
      minY: 0,
      maxX: 1500,
      maxY: 1500,
    });

    // Should only match nodes in the top-left region (approx 4 nodes: (0,0), (1000,0), (0,1000), (1000,1000))
    expect(visibleIds.length).toBe(4);
  });
});
