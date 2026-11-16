import { describe, it, expect } from 'vitest';
import { calculateGraphLayout } from '../packages/worker-layout/src/layout-engine';
import type { CanvasNode, CanvasEdge } from '@studio/shared-contracts';

describe('Layout Engine & Worker Auto-Arrangement', () => {
  const nodeA: CanvasNode = {
    id: '11111111-1111-4111-a111-111111111111',
    type: 'trigger',
    title: 'HTTP Webhook Trigger',
    position: { x: 0, y: 0 },
    dimension: { width: 200, height: 80 },
    zIndex: 0,
    status: 'idle',
    ports: [{ id: 'out-1', type: 'output', position: 'bottom' }],
    data: {},
    locked: false,
  };

  const nodeB: CanvasNode = {
    id: '22222222-2222-4222-a222-222222222222',
    type: 'workflow_step',
    title: 'Transform Payload',
    position: { x: 0, y: 0 },
    dimension: { width: 200, height: 80 },
    zIndex: 0,
    status: 'idle',
    ports: [
      { id: 'in-1', type: 'input', position: 'top' },
      { id: 'out-1', type: 'output', position: 'bottom' },
    ],
    data: {},
    locked: false,
  };

  const nodeC: CanvasNode = {
    id: '33333333-3333-4333-a333-333333333333',
    type: 'decision',
    title: 'Validate Schema',
    position: { x: 0, y: 0 },
    dimension: { width: 200, height: 80 },
    zIndex: 0,
    status: 'idle',
    ports: [{ id: 'in-1', type: 'input', position: 'top' }],
    data: {},
    locked: false,
  };

  const edgeAB: CanvasEdge = {
    id: 'e1111111-1111-4111-a111-111111111111',
    sourceNodeId: nodeA.id,
    sourcePortId: 'out-1',
    targetNodeId: nodeB.id,
    targetPortId: 'in-1',
    type: 'bezier',
    color: '#6366f1',
    animated: false,
  };

  const edgeBC: CanvasEdge = {
    id: 'e2222222-2222-4222-a222-222222222222',
    sourceNodeId: nodeB.id,
    sourcePortId: 'out-1',
    targetNodeId: nodeC.id,
    targetPortId: 'in-1',
    type: 'bezier',
    color: '#6366f1',
    animated: false,
  };

  it('lays out a directed acyclic pipeline with increasing vertical ranks', () => {
    const nodes = { [nodeA.id]: nodeA, [nodeB.id]: nodeB, [nodeC.id]: nodeC };
    const edges = { [edgeAB.id]: edgeAB, [edgeBC.id]: edgeBC };

    const result = calculateGraphLayout(nodes, edges, { direction: 'TB', nodeSpacingY: 150 });

    expect(result.nodes[nodeA.id]).toBeDefined();
    expect(result.nodes[nodeB.id]).toBeDefined();
    expect(result.nodes[nodeC.id]).toBeDefined();

    // Node A (trigger) should be at top
    // Node B (step) below A
    // Node C (decision) below B
    expect(result.nodes[nodeB.id]!.y).toBeGreaterThan(result.nodes[nodeA.id]!.y);
    expect(result.nodes[nodeC.id]!.y).toBeGreaterThan(result.nodes[nodeB.id]!.y);
  });

  it('handles cyclic dependencies gracefully without infinite looping', () => {
    const nodes = { [nodeA.id]: nodeA, [nodeB.id]: nodeB };
    // Create cycle: A -> B and B -> A
    const edgeBA: CanvasEdge = {
      id: 'e3333333-3333-4333-a333-333333333333',
      sourceNodeId: nodeB.id,
      sourcePortId: 'out-1',
      targetNodeId: nodeA.id,
      targetPortId: 'in-1',
      type: 'bezier',
      color: '#ef4444',
      animated: false,
    };

    const edges = { [edgeAB.id]: edgeAB, [edgeBA.id]: edgeBA };

    const result = calculateGraphLayout(nodes, edges);
    expect(result.nodes[nodeA.id]).toBeDefined();
    expect(result.nodes[nodeB.id]).toBeDefined();
  });
});
