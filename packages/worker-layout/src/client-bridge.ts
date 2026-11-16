import type { CanvasNode, CanvasEdge } from '@studio/shared-contracts';
import { calculateGraphLayout, type LayoutOptions, type LayoutResult } from './layout-engine';
import type { LayoutWorkerRequest, LayoutWorkerResponse } from './worker';

export class LayoutClientBridge {
  private worker: Worker | null = null;
  private pendingRequests: Map<
    string,
    {
      resolve: (res: LayoutResult) => void;
      reject: (err: Error) => void;
      timer: ReturnType<typeof setTimeout>;
    }
  > = new Map();

  constructor(workerInstance?: Worker) {
    if (workerInstance) {
      this.initWorker(workerInstance);
    }
  }

  public initWorker(worker: Worker): void {
    this.worker = worker;
    this.worker.addEventListener('message', (event: MessageEvent<LayoutWorkerResponse>) => {
      const { id, type, result, error } = event.data;
      const pending = this.pendingRequests.get(id);
      if (!pending) return;

      clearTimeout(pending.timer);
      this.pendingRequests.delete(id);

      if (type === 'LAYOUT_SUCCESS' && result) {
        pending.resolve(result);
      } else {
        pending.reject(new Error(error || 'Layout computation failed in worker'));
      }
    });
  }

  public async computeLayout(
    nodes: Record<string, CanvasNode>,
    edges: Record<string, CanvasEdge>,
    options: LayoutOptions = {},
    timeoutMs = 5000
  ): Promise<LayoutResult> {
    // Fallback directly to synchronous calculation if Worker is unavailable or in Node/Vitest
    if (!this.worker || typeof window === 'undefined') {
      return calculateGraphLayout(nodes, edges, options);
    }

    const id = `req_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

    return new Promise<LayoutResult>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pendingRequests.delete(id);
        // Fallback to sync calculation if worker times out
        console.warn(`[LayoutClientBridge] Worker layout timed out after ${timeoutMs}ms. Falling back to sync.`);
        try {
          resolve(calculateGraphLayout(nodes, edges, options));
        } catch (err) {
          reject(err instanceof Error ? err : new Error(String(err)));
        }
      }, timeoutMs);

      this.pendingRequests.set(id, { resolve, reject, timer });

      const request: LayoutWorkerRequest = {
        id,
        type: 'CALCULATE_LAYOUT',
        nodes,
        edges,
        options,
      };

      this.worker!.postMessage(request);
    });
  }

  public destroy(): void {
    for (const [, pending] of this.pendingRequests) {
      clearTimeout(pending.timer);
      pending.reject(new Error('LayoutClientBridge destroyed'));
    }
    this.pendingRequests.clear();
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }
}
