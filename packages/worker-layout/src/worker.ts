import { calculateGraphLayout, type LayoutOptions, type LayoutResult } from './layout-engine';
import type { CanvasNode, CanvasEdge } from '@studio/shared-contracts';

export interface LayoutWorkerRequest {
  id: string;
  type: 'CALCULATE_LAYOUT';
  nodes: Record<string, CanvasNode>;
  edges: Record<string, CanvasEdge>;
  options?: LayoutOptions;
}

export interface LayoutWorkerResponse {
  id: string;
  type: 'LAYOUT_SUCCESS' | 'LAYOUT_ERROR';
  result?: LayoutResult;
  error?: string;
}

// In Worker context
if (typeof self !== 'undefined' && typeof (self as unknown as Worker).postMessage === 'function') {
  self.addEventListener('message', (event: MessageEvent<LayoutWorkerRequest>) => {
    const { id, type, nodes, edges, options } = event.data;

    if (type === 'CALCULATE_LAYOUT') {
      try {
        const result = calculateGraphLayout(nodes, edges, options);
        const response: LayoutWorkerResponse = {
          id,
          type: 'LAYOUT_SUCCESS',
          result,
        };
        (self as unknown as Worker).postMessage(response);
      } catch (err) {
        const response: LayoutWorkerResponse = {
          id,
          type: 'LAYOUT_ERROR',
          error: err instanceof Error ? err.message : String(err),
        };
        (self as unknown as Worker).postMessage(response);
      }
    }
  });
}
