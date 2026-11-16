import React, { useState, useEffect, useRef } from 'react';
import { TopNavbar } from './components/TopNavbar';
import { SidebarPalette } from './components/SidebarPalette';
import { MfePluginHost } from './components/MfePluginHost';
import {
  CollaborativeCanvas,
  YjsCanvasStore,
} from '@studio/canvas-engine';
import { LayoutClientBridge } from '@studio/worker-layout';
import type { CanvasNode, CanvasEdge } from '@studio/shared-contracts';

export const App: React.FC = () => {
  const storeRef = useRef<YjsCanvasStore>(new YjsCanvasStore());
  const layoutBridgeRef = useRef<LayoutClientBridge>(new LayoutClientBridge());

  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  // Initialize seed workflow graph for initial demonstration
  useEffect(() => {
    const store = storeRef.current;

    // Only populate if empty
    if (Object.keys(store.getNodes()).length === 0) {
      const node1: CanvasNode = {
        id: '10000000-0000-4000-8000-000000000001',
        type: 'trigger',
        title: 'User Registration Event',
        position: { x: 120, y: 140 },
        dimension: { width: 220, height: 80 },
        zIndex: 0,
        status: 'success',
        ports: [
          { id: 'in-1', type: 'input', position: 'left' },
          { id: 'out-1', type: 'output', position: 'right' },
        ],
        data: { topic: 'auth.user.registered' },
        locked: false,
      };

      const node2: CanvasNode = {
        id: '10000000-0000-4000-8000-000000000002',
        type: 'workflow_step',
        title: 'Enrich Customer Profile',
        position: { x: 440, y: 140 },
        dimension: { width: 220, height: 80 },
        zIndex: 0,
        status: 'running',
        ports: [
          { id: 'in-1', type: 'input', position: 'left' },
          { id: 'out-1', type: 'output', position: 'right' },
        ],
        data: { service: 'ClearbitAPI' },
        locked: false,
      };

      const node3: CanvasNode = {
        id: '10000000-0000-4000-8000-000000000003',
        type: 'decision',
        title: 'Enterprise Tier Check',
        position: { x: 760, y: 140 },
        dimension: { width: 220, height: 80 },
        zIndex: 0,
        status: 'idle',
        ports: [
          { id: 'in-1', type: 'input', position: 'left' },
          { id: 'out-1', type: 'output', position: 'right' },
        ],
        data: { condition: 'plan === "enterprise"' },
        locked: false,
      };

      const edge1: CanvasEdge = {
        id: 'e1000000-0000-4000-8000-000000000001',
        sourceNodeId: node1.id,
        sourcePortId: 'out-1',
        targetNodeId: node2.id,
        targetPortId: 'in-1',
        type: 'bezier',
        color: '#6366f1',
        animated: true,
      };

      const edge2: CanvasEdge = {
        id: 'e1000000-0000-4000-8000-000000000002',
        sourceNodeId: node2.id,
        sourcePortId: 'out-1',
        targetNodeId: node3.id,
        targetPortId: 'in-1',
        type: 'bezier',
        color: '#6366f1',
        animated: false,
      };

      store.setNode(node1);
      store.setNode(node2);
      store.setNode(node3);
      store.setEdge(edge1);
      store.setEdge(edge2);
    }

    const updateUndoRedoState = () => {
      setCanUndo(store.canUndo());
      setCanRedo(store.canRedo());
    };

    updateUndoRedoState();
    const unsubscribe = store.subscribe(updateUndoRedoState);
    return () => unsubscribe();
  }, []);

  const handleAddNode = (type: CanvasNode['type'], title: string) => {
    const store = storeRef.current;
    const existingCount = Object.keys(store.getNodes()).length;

    const newNode: CanvasNode = {
      id: crypto.randomUUID(),
      type,
      title: `${title} #${existingCount + 1}`,
      position: {
        x: 200 + (existingCount % 4) * 80,
        y: 200 + (existingCount % 4) * 80,
      },
      dimension: { width: 220, height: 80 },
      zIndex: 0,
      status: 'idle',
      ports: [
        { id: 'in-1', type: 'input', position: 'left' },
        { id: 'out-1', type: 'output', position: 'right' },
      ],
      data: {},
      locked: false,
    };

    store.setNode(newNode);
  };

  const handleAutoLayout = async () => {
    const store = storeRef.current;
    const nodes = store.getNodes();
    const edges = store.getEdges();

    try {
      const layoutResult = await layoutBridgeRef.current.computeLayout(nodes, edges, {
        direction: 'LR',
        nodeSpacingX: 300,
        nodeSpacingY: 150,
      });

      store.batchUpdatePositions(layoutResult.nodes);
    } catch (err) {
      console.error('[App] Auto-layout calculation failed:', err);
    }
  };

  const handleClear = () => {
    const store = storeRef.current;
    const nodeIds = Object.keys(store.getNodes());
    for (const id of nodeIds) {
      store.deleteNode(id);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-zinc-950 font-sans">
      {/* Top Navigation Bar */}
      <TopNavbar
        store={storeRef.current}
        onAutoLayout={handleAutoLayout}
        onClear={handleClear}
        canUndo={canUndo}
        canRedo={canRedo}
      />

      {/* Main Studio Body */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Left: Component & Step Palette */}
        <SidebarPalette onAddNode={handleAddNode} />

        {/* Center: Collaborative 60 FPS Viewport-Culled Canvas */}
        <main className="flex-1 relative overflow-hidden">
          <CollaborativeCanvas store={storeRef.current} />
        </main>

        {/* Right: Remote Micro-Frontend (Analytics & Inspector Panel) */}
        <aside className="w-80 h-full border-l border-zinc-800 bg-zinc-900 z-10">
          <MfePluginHost />
        </aside>
      </div>
    </div>
  );
};

export default App;
