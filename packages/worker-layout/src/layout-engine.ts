import type { CanvasNode, CanvasEdge } from '@studio/shared-contracts';

export interface LayoutOptions {
  direction?: 'TB' | 'LR';
  nodeSpacingX?: number;
  nodeSpacingY?: number;
  startX?: number;
  startY?: number;
}

export interface LayoutResult {
  nodes: Record<string, { x: number; y: number }>;
  width: number;
  height: number;
}

/**
 * High-performance Hierarchical Graph Auto-Layout Algorithm
 * Offloaded to Web Worker to keep main thread at 60 FPS
 */
export function calculateGraphLayout(
  nodes: Record<string, CanvasNode>,
  edges: Record<string, CanvasEdge>,
  options: LayoutOptions = {}
): LayoutResult {
  const {
    direction = 'TB',
    nodeSpacingX = 260,
    nodeSpacingY = 160,
    startX = 100,
    startY = 100,
  } = options;

  const nodeIds = Object.keys(nodes);
  if (nodeIds.length === 0) {
    return { nodes: {}, width: 0, height: 0 };
  }

  // 1. Build Adjacency Matrix & In-Degree Map
  const inDegree: Map<string, number> = new Map();
  const outgoing: Map<string, string[]> = new Map();

  for (const id of nodeIds) {
    inDegree.set(id, 0);
    outgoing.set(id, []);
  }

  for (const edge of Object.values(edges)) {
    if (nodes[edge.sourceNodeId] && nodes[edge.targetNodeId]) {
      outgoing.get(edge.sourceNodeId)?.push(edge.targetNodeId);
      inDegree.set(edge.targetNodeId, (inDegree.get(edge.targetNodeId) || 0) + 1);
    }
  }

  // 2. Layer Assignment using Topological / Longest-Path Layering
  const layers: string[][] = [];
  const assignedLayer: Map<string, number> = new Map();

  // Seed with root nodes (inDegree === 0)
  let currentLayer = nodeIds.filter((id) => (inDegree.get(id) || 0) === 0);
  if (currentLayer.length === 0 && nodeIds.length > 0) {
    // Handle cyclic graphs safely by picking the first node
    currentLayer = [nodeIds[0]!];
  }

  let layerIndex = 0;
  const visited = new Set<string>();

  while (currentLayer.length > 0) {
    layers[layerIndex] = [];
    const nextLayerCandidates: string[] = [];

    for (const nodeId of currentLayer) {
      if (visited.has(nodeId)) continue;
      visited.add(nodeId);
      layers[layerIndex]!.push(nodeId);
      assignedLayer.set(nodeId, layerIndex);

      const targets = outgoing.get(nodeId) || [];
      for (const targetId of targets) {
        if (!visited.has(targetId)) {
          nextLayerCandidates.push(targetId);
        }
      }
    }

    // Deduplicate next layer candidates
    currentLayer = Array.from(new Set(nextLayerCandidates));
    layerIndex++;
    if (layerIndex > 1000) break; // Infinite loop guard
  }

  // Put any disconnected leftover nodes into their own layer
  const unassigned = nodeIds.filter((id) => !assignedLayer.has(id));
  if (unassigned.length > 0) {
    layers.push(unassigned);
  }

  // 3. Compute Coordinates based on Layer Index & Direction
  const updatedCoords: Record<string, { x: number; y: number }> = {};
  let maxExtentX = 0;
  let maxExtentY = 0;

  for (let l = 0; l < layers.length; l++) {
    const layerNodes = layers[l]!;
    const layerBreadth = layerNodes.length;

    for (let i = 0; i < layerBreadth; i++) {
      const nodeId = layerNodes[i]!;
      const node = nodes[nodeId]!;

      let x: number;
      let y: number;

      if (direction === 'TB') {
        x = startX + i * nodeSpacingX;
        y = startY + l * nodeSpacingY;
      } else {
        x = startX + l * nodeSpacingX;
        y = startY + i * nodeSpacingY;
      }

      updatedCoords[nodeId] = { x, y };

      maxExtentX = Math.max(maxExtentX, x + node.dimension.width);
      maxExtentY = Math.max(maxExtentY, y + node.dimension.height);
    }
  }

  return {
    nodes: updatedCoords,
    width: maxExtentX + 200,
    height: maxExtentY + 200,
  };
}
