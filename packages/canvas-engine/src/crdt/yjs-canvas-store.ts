import * as Y from 'yjs';
import type { CanvasNode, CanvasEdge } from '@studio/shared-contracts';

export type CanvasStoreListener = () => void;

/**
 * Enterprise CRDT Document Store powered by Yjs
 * Solves the distributed undo/redo paradox by scoping Y.UndoManager to the local client origin.
 */
export class YjsCanvasStore {
  public readonly doc: Y.Doc;
  public readonly nodesMap: Y.Map<CanvasNode>;
  public readonly edgesMap: Y.Map<CanvasEdge>;
  public readonly undoManager: Y.UndoManager;
  public readonly localOrigin: symbol;

  private listeners: Set<CanvasStoreListener> = new Set();

  constructor(doc?: Y.Doc) {
    this.doc = doc ?? new Y.Doc();
    this.nodesMap = this.doc.getMap<CanvasNode>('nodes');
    this.edgesMap = this.doc.getMap<CanvasEdge>('edges');

    // Unique local client transaction origin to isolate undo/redo
    this.localOrigin = Symbol('LOCAL_CLIENT_ORIGIN');

    // Scoped UndoManager targeting nodes and edges maps exclusively for local mutations
    this.undoManager = new Y.UndoManager([this.nodesMap, this.edgesMap], {
      trackedOrigins: new Set([this.localOrigin]),
      captureTimeout: 400,
    });

    // Notify listeners on local or remote changes
    this.nodesMap.observe(() => this.notify());
    this.edgesMap.observe(() => this.notify());
  }

  public setNode(node: CanvasNode, origin: unknown = this.localOrigin): void {
    this.doc.transact(() => {
      this.nodesMap.set(node.id, node);
    }, origin);
  }

  public updateNodePosition(nodeId: string, x: number, y: number): void {
    const existing = this.nodesMap.get(nodeId);
    if (!existing) return;

    this.doc.transact(() => {
      this.nodesMap.set(nodeId, {
        ...existing,
        position: { x, y },
      });
    }, this.localOrigin);
  }

  public updateNodeStatus(nodeId: string, status: CanvasNode['status']): void {
    const existing = this.nodesMap.get(nodeId);
    if (!existing) return;

    this.doc.transact(() => {
      this.nodesMap.set(nodeId, {
        ...existing,
        status,
      });
    }, this.localOrigin);
  }

  public deleteNode(nodeId: string): void {
    this.doc.transact(() => {
      this.nodesMap.delete(nodeId);
      // Cascade delete connected edges
      for (const [edgeId, edge] of this.edgesMap.entries()) {
        if (edge.sourceNodeId === nodeId || edge.targetNodeId === nodeId) {
          this.edgesMap.delete(edgeId);
        }
      }
    }, this.localOrigin);
  }

  public setEdge(edge: CanvasEdge, origin: unknown = this.localOrigin): void {
    this.doc.transact(() => {
      this.edgesMap.set(edge.id, edge);
    }, origin);
  }

  public deleteEdge(edgeId: string): void {
    this.doc.transact(() => {
      this.edgesMap.delete(edgeId);
    }, this.localOrigin);
  }

  public batchUpdatePositions(updates: Record<string, { x: number; y: number }>): void {
    this.doc.transact(() => {
      for (const [id, pos] of Object.entries(updates)) {
        const node = this.nodesMap.get(id);
        if (node) {
          this.nodesMap.set(id, {
            ...node,
            position: pos,
          });
        }
      }
    }, this.localOrigin);
  }

  public stopCapturing(): void {
    this.undoManager.stopCapturing();
  }

  public undo(): boolean {
    if (this.canUndo()) {
      this.undoManager.undo();
      return true;
    }
    return false;
  }

  public redo(): boolean {
    if (this.canRedo()) {
      this.undoManager.redo();
      return true;
    }
    return false;
  }

  public canUndo(): boolean {
    return this.undoManager.undoStack.length > 0;
  }

  public canRedo(): boolean {
    return this.undoManager.redoStack.length > 0;
  }

  public getNodes(): Record<string, CanvasNode> {
    const record: Record<string, CanvasNode> = {};
    for (const [id, node] of this.nodesMap.entries()) {
      record[id] = node;
    }
    return record;
  }

  public getEdges(): Record<string, CanvasEdge> {
    const record: Record<string, CanvasEdge> = {};
    for (const [id, edge] of this.edgesMap.entries()) {
      record[id] = edge;
    }
    return record;
  }

  public subscribe(listener: CanvasStoreListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  public exportSnapshot(): Uint8Array {
    return Y.encodeStateAsUpdate(this.doc);
  }

  public importSnapshot(snapshot: Uint8Array): void {
    this.doc.transact(() => {
      Y.applyUpdate(this.doc, snapshot, this.localOrigin);
    }, this.localOrigin);
  }

  public destroy(): void {
    this.listeners.clear();
    this.undoManager.destroy();
    this.doc.destroy();
  }
}
