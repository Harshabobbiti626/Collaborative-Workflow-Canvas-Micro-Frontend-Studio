import { create } from 'zustand';
import type { Point, Rect } from '@studio/shared-contracts';

export type ToolMode = 'select' | 'hand' | 'node' | 'connect';

export interface TransientDragState {
  isDragging: boolean;
  startPoint: Point;
  currentOffset: Point;
  initialPositions: Record<string, Point>;
}

export interface TransientConnectionState {
  isConnecting: boolean;
  sourceNodeId: string;
  sourcePortId: string;
  sourcePoint: Point;
  currentPoint: Point;
}

export interface CanvasUIState {
  toolMode: ToolMode;
  selectedNodeIds: string[];
  hoveredNodeId: string | null;
  marqueeRect: Rect | null;
  dragState: TransientDragState | null;
  connectionState: TransientConnectionState | null;

  setToolMode: (mode: ToolMode) => void;
  setSelectedNodeIds: (ids: string[]) => void;
  toggleNodeSelection: (id: string, multiSelect?: boolean) => void;
  clearSelection: () => void;
  setHoveredNodeId: (id: string | null) => void;
  setMarqueeRect: (rect: Rect | null) => void;
  setDragState: (drag: TransientDragState | null) => void;
  setConnectionState: (conn: TransientConnectionState | null) => void;
}

export const useCanvasUIStore = create<CanvasUIState>((set) => ({
  toolMode: 'select',
  selectedNodeIds: [],
  hoveredNodeId: null,
  marqueeRect: null,
  dragState: null,
  connectionState: null,

  setToolMode: (toolMode) => set({ toolMode }),
  setSelectedNodeIds: (selectedNodeIds) => set({ selectedNodeIds }),
  toggleNodeSelection: (id, multiSelect = false) =>
    set((state) => {
      if (multiSelect) {
        const exists = state.selectedNodeIds.includes(id);
        return {
          selectedNodeIds: exists
            ? state.selectedNodeIds.filter((nodeId) => nodeId !== id)
            : [...state.selectedNodeIds, id],
        };
      }
      return { selectedNodeIds: [id] };
    }),
  clearSelection: () => set({ selectedNodeIds: [] }),
  setHoveredNodeId: (hoveredNodeId) => set({ hoveredNodeId }),
  setMarqueeRect: (marqueeRect) => set({ marqueeRect }),
  setDragState: (dragState) => set({ dragState }),
  setConnectionState: (connectionState) => set({ connectionState }),
}));
