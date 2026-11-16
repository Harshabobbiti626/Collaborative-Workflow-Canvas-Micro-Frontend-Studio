import React, { useRef, useEffect, useCallback } from 'react';
import { CameraController } from '../camera/camera-controller';
import { SpatialIndex } from '../spatial/spatial-index';
import { YjsCanvasStore } from '../crdt/yjs-canvas-store';
import { Canvas2DRenderer } from '../renderer/canvas-2d-renderer';
import { useCanvasUIStore } from '../store/canvas-ui-store';
import {
  TypedEventBus,
  type Point,
  type Rect,
  type CanvasNode,
} from '@studio/shared-contracts';

export interface CollaborativeCanvasProps {
  store: YjsCanvasStore;
  className?: string;
  onNodeSelect?: (node: CanvasNode | null) => void;
}

export const CollaborativeCanvas: React.FC<CollaborativeCanvasProps> = ({
  store,
  className = '',
  onNodeSelect,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const gridCanvasRef = useRef<HTMLCanvasElement>(null);
  const sceneCanvasRef = useRef<HTMLCanvasElement>(null);
  const scratchpadCanvasRef = useRef<HTMLCanvasElement>(null);

  const cameraRef = useRef<CameraController>(new CameraController());
  const spatialIndexRef = useRef<SpatialIndex>(new SpatialIndex());
  const eventBus = useRef<TypedEventBus>(TypedEventBus.getInstance());

  const {
    toolMode,
    selectedNodeIds,
    hoveredNodeId,
    setSelectedNodeIds,
    setHoveredNodeId,
    toggleNodeSelection,
    clearSelection,
  } = useCanvasUIStore();

  // Interaction tracking state
  const interactionRef = useRef<{
    isPointerDown: boolean;
    pointerStart: Point;
    pointerCurrent: Point;
    isPanning: boolean;
    isDraggingNodes: boolean;
    isMarquee: boolean;
    isConnecting: boolean;
    connectingSourceNodeId: string | null;
    initialNodePositions: Record<string, Point>;
    dragOffset: Point;
    rafId: number | null;
  }>({
    isPointerDown: false,
    pointerStart: { x: 0, y: 0 },
    pointerCurrent: { x: 0, y: 0 },
    isPanning: false,
    isDraggingNodes: false,
    isMarquee: false,
    isConnecting: false,
    connectingSourceNodeId: null,
    initialNodePositions: {},
    dragOffset: { x: 0, y: 0 },
    rafId: null,
  });

  // Re-render scene canvas with spatial index frustum culling
  const renderSceneLayer = useCallback(() => {
    const sceneCanvas = sceneCanvasRef.current;
    if (!sceneCanvas) return;
    const ctx = sceneCanvas.getContext('2d');
    if (!ctx) return;

    const camera = cameraRef.current;
    const spatialIndex = spatialIndexRef.current;
    const transform = camera.getTransform();

    const bounds = camera.getVisibleWorldBounds(sceneCanvas.width, sceneCanvas.height);
    const visibleIds = new Set(spatialIndex.searchViewport(bounds));

    const nodes = store.getNodes();
    const edges = store.getEdges();

    Canvas2DRenderer.renderScene(
      ctx,
      transform,
      nodes,
      edges,
      visibleIds,
      new Set(selectedNodeIds),
      hoveredNodeId
    );
  }, [store, selectedNodeIds, hoveredNodeId]);

  // Re-render background grid
  const renderGridLayer = useCallback(() => {
    const gridCanvas = gridCanvasRef.current;
    if (!gridCanvas) return;
    const ctx = gridCanvas.getContext('2d');
    if (!ctx) return;

    const transform = cameraRef.current.getTransform();
    Canvas2DRenderer.renderGrid(ctx, transform, gridCanvas.width, gridCanvas.height);
  }, []);

  // Update canvas dimensions with device pixel ratio
  const resizeCanvases = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;
    const dpr = window.devicePixelRatio || 1;

    [gridCanvasRef.current, sceneCanvasRef.current, scratchpadCanvasRef.current].forEach((canvas) => {
      if (canvas) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.resetTransform?.();
          ctx.scale(dpr, dpr);
        }
      }
    });

    renderGridLayer();
    renderSceneLayer();
  }, [renderGridLayer, renderSceneLayer]);

  // Sync Yjs store changes with spatial index & trigger scene repaint
  useEffect(() => {
    const handleStoreChange = () => {
      const nodes = Object.values(store.getNodes());
      spatialIndexRef.current.bulkLoad(nodes);
      renderSceneLayer();
    };

    handleStoreChange();
    const unsubscribe = store.subscribe(handleStoreChange);
    return () => unsubscribe();
  }, [store, renderSceneLayer]);

  // Handle ResizeObserver
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      resizeCanvases();
    });
    observer.observe(container);

    return () => observer.disconnect();
  }, [resizeCanvases]);

  // Pointer event handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const screenPt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    const worldPt = cameraRef.current.screenToWorld(screenPt);

    const interaction = interactionRef.current;
    interaction.isPointerDown = true;
    interaction.pointerStart = screenPt;
    interaction.pointerCurrent = screenPt;

    // Check hit test against visible nodes
    const nodes = store.getNodes();
    let hitNode: CanvasNode | null = null;

    for (const node of Object.values(nodes)) {
      if (
        worldPt.x >= node.position.x &&
        worldPt.x <= node.position.x + node.dimension.width &&
        worldPt.y >= node.position.y &&
        worldPt.y <= node.position.y + node.dimension.height
      ) {
        hitNode = node;
        break;
      }
    }

    // Check if clicked output port (right handle) to start wiring
    if (hitNode) {
      const portX = hitNode.position.x + hitNode.dimension.width;
      const portY = hitNode.position.y + hitNode.dimension.height / 2;
      const distToPort = Math.hypot(worldPt.x - portX, worldPt.y - portY);

      if (distToPort <= 15) {
        interaction.isConnecting = true;
        interaction.connectingSourceNodeId = hitNode.id;
        return;
      }
    }

    if (e.button === 1 || toolMode === 'hand') {
      // Middle click or hand tool -> Pan
      interaction.isPanning = true;
    } else if (hitNode) {
      // Node clicked
      interaction.isDraggingNodes = true;
      const isMulti = e.shiftKey || e.metaKey || e.ctrlKey;

      if (!selectedNodeIds.includes(hitNode.id) && !isMulti) {
        setSelectedNodeIds([hitNode.id]);
        onNodeSelect?.(hitNode);
        eventBus.current.emit('canvas:node:selected', { nodeId: hitNode.id, node: hitNode });
      } else if (isMulti) {
        toggleNodeSelection(hitNode.id, true);
      }

      // Record starting positions of selected nodes for fluid drag
      const currentSelected = selectedNodeIds.includes(hitNode.id)
        ? selectedNodeIds
        : [hitNode.id];

      const initialPositions: Record<string, Point> = {};
      currentSelected.forEach((id) => {
        const n = nodes[id];
        if (n) initialPositions[id] = { ...n.position };
      });
      interaction.initialNodePositions = initialPositions;
    } else {
      // Blank canvas click -> Marquee selection
      interaction.isMarquee = true;
      if (!e.shiftKey) {
        clearSelection();
        onNodeSelect?.(null);
        eventBus.current.emit('canvas:node:selected', { nodeId: null, node: null });
      }
    }

    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const screenPt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    const interaction = interactionRef.current;
    interaction.pointerCurrent = screenPt;

    if (!interaction.isPointerDown) {
      // Hover detection
      const worldPt = cameraRef.current.screenToWorld(screenPt);
      const nodes = store.getNodes();
      let hovered: string | null = null;
      for (const node of Object.values(nodes)) {
        if (
          worldPt.x >= node.position.x &&
          worldPt.x <= node.position.x + node.dimension.width &&
          worldPt.y >= node.position.y &&
          worldPt.y <= node.position.y + node.dimension.height
        ) {
          hovered = node.id;
          break;
        }
      }
      setHoveredNodeId(hovered);
      return;
    }

    const dx = screenPt.x - interaction.pointerStart.x;
    const dy = screenPt.y - interaction.pointerStart.y;

    if (interaction.isPanning) {
      cameraRef.current.panBy(e.movementX, e.movementY);
      renderGridLayer();
      renderSceneLayer();
      return;
    }

    // Schedule 60fps render on scratchpad overlay
    if (!interaction.rafId) {
      interaction.rafId = requestAnimationFrame(() => {
        interaction.rafId = null;
        const scratchpad = scratchpadCanvasRef.current;
        if (!scratchpad) return;
        const ctx = scratchpad.getContext('2d');
        if (!ctx) return;

        const camera = cameraRef.current;
        const transform = camera.getTransform();
        const nodes = store.getNodes();

        let dragPositions: Record<string, Point> | null = null;
        let connectionLine: { source: Point; current: Point } | null = null;
        let marqueeRect: Rect | null = null;

        if (interaction.isDraggingNodes) {
          const worldDelta = { x: dx / transform.zoom, y: dy / transform.zoom };
          dragPositions = {};
          for (const [id, initialPos] of Object.entries(interaction.initialNodePositions)) {
            dragPositions[id] = {
              x: initialPos.x + worldDelta.x,
              y: initialPos.y + worldDelta.y,
            };
          }
        } else if (interaction.isConnecting && interaction.connectingSourceNodeId) {
          const srcNode = nodes[interaction.connectingSourceNodeId];
          if (srcNode) {
            connectionLine = {
              source: {
                x: srcNode.position.x + srcNode.dimension.width,
                y: srcNode.position.y + srcNode.dimension.height / 2,
              },
              current: camera.screenToWorld(screenPt),
            };
          }
        } else if (interaction.isMarquee) {
          const startWorld = camera.screenToWorld(interaction.pointerStart);
          const currentWorld = camera.screenToWorld(screenPt);
          marqueeRect = {
            x: Math.min(startWorld.x, currentWorld.x),
            y: Math.min(startWorld.y, currentWorld.y),
            width: Math.abs(currentWorld.x - startWorld.x),
            height: Math.abs(currentWorld.y - startWorld.y),
          };
        }

        Canvas2DRenderer.renderScratchpad(
          ctx,
          transform,
          dragPositions,
          nodes,
          connectionLine,
          marqueeRect
        );
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const interaction = interactionRef.current;
    if (!interaction.isPointerDown) return;

    if (interaction.rafId) {
      cancelAnimationFrame(interaction.rafId);
      interaction.rafId = null;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const screenPt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    const dx = screenPt.x - interaction.pointerStart.x;
    const dy = screenPt.y - interaction.pointerStart.y;
    const transform = cameraRef.current.getTransform();

    // 1. Commit Drag Mutations to Yjs CRDT Document
    if (interaction.isDraggingNodes && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
      const worldDelta = { x: dx / transform.zoom, y: dy / transform.zoom };
      const updates: Record<string, { x: number; y: number }> = {};

      for (const [id, initialPos] of Object.entries(interaction.initialNodePositions)) {
        updates[id] = {
          x: Math.round(initialPos.x + worldDelta.x),
          y: Math.round(initialPos.y + worldDelta.y),
        };
      }
      store.batchUpdatePositions(updates);
    }

    // 2. Commit Edge Connection if dropped onto a target node input port
    if (interaction.isConnecting && interaction.connectingSourceNodeId) {
      const worldPt = cameraRef.current.screenToWorld(screenPt);
      const nodes = store.getNodes();

      for (const targetNode of Object.values(nodes)) {
        if (targetNode.id === interaction.connectingSourceNodeId) continue;

        const portX = targetNode.position.x;
        const portY = targetNode.position.y + targetNode.dimension.height / 2;
        const dist = Math.hypot(worldPt.x - portX, worldPt.y - portY);

        if (dist <= 25) {
          // Connect nodes
          const newEdge = {
            id: crypto.randomUUID(),
            sourceNodeId: interaction.connectingSourceNodeId,
            sourcePortId: 'out-1',
            targetNodeId: targetNode.id,
            targetPortId: 'in-1',
            type: 'bezier' as const,
            color: '#6366f1',
            animated: false,
          };
          store.setEdge(newEdge);
          eventBus.current.emit('canvas:edge:created', { edge: newEdge });
          break;
        }
      }
    }

    // 3. Clear Scratchpad Canvas
    const scratchpad = scratchpadCanvasRef.current;
    if (scratchpad) {
      const ctx = scratchpad.getContext('2d');
      ctx?.clearRect(0, 0, scratchpad.width, scratchpad.height);
    }

    // Reset interaction flags
    interaction.isPointerDown = false;
    interaction.isPanning = false;
    interaction.isDraggingNodes = false;
    interaction.isMarquee = false;
    interaction.isConnecting = false;
    interaction.connectingSourceNodeId = null;
    interaction.initialNodePositions = {};

    e.currentTarget.releasePointerCapture(e.pointerId);
    renderSceneLayer();
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const screenPt = { x: e.clientX - rect.left, y: e.clientY - rect.top };

    if (e.ctrlKey || e.metaKey) {
      // Zoom
      cameraRef.current.zoomAtPoint(screenPt, e.deltaY);
    } else {
      // Pan
      cameraRef.current.panBy(-e.deltaX, -e.deltaY);
    }

    renderGridLayer();
    renderSceneLayer();
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden select-none bg-zinc-950 ${className}`}
    >
      {/* Layer 1: Background Grid */}
      <canvas ref={gridCanvasRef} className="absolute inset-0 pointer-events-none" />

      {/* Layer 2: Main Culled Scene Canvas */}
      <canvas ref={sceneCanvasRef} className="absolute inset-0 pointer-events-none" />

      {/* Layer 3: Detached Scratchpad Overlay (Interactive Gestures) */}
      <canvas
        ref={scratchpadCanvasRef}
        className="absolute inset-0 cursor-crosshair"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
      />
    </div>
  );
};
