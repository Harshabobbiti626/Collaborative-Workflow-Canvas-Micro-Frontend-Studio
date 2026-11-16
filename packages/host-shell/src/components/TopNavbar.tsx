import React from 'react';
import {
  Undo2,
  Redo2,
  Sparkles,
  Trash2,
  Layers,
} from 'lucide-react';
import type { YjsCanvasStore } from '@studio/canvas-engine';

interface TopNavbarProps {
  store: YjsCanvasStore;
  onAutoLayout: () => void;
  onClear: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  store,
  onAutoLayout,
  onClear,
  canUndo,
  canRedo,
}) => {
  return (
    <header className="h-14 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between px-4 z-20 select-none">
      {/* Left: Brand & Room Info */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Layers className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
            Workflow Studio
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 font-normal">
              v1.0.0
            </span>
          </h1>
          <p className="text-[11px] text-zinc-500">Module Federation 2.0 + Yjs CRDT</p>
        </div>
      </div>

      {/* Center: Canvas Controls */}
      <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-lg border border-zinc-800/80">
        <button
          onClick={() => store.undo()}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          className={`p-1.5 rounded-md transition-colors ${
            canUndo
              ? 'text-zinc-300 hover:text-white hover:bg-zinc-800'
              : 'text-zinc-600 cursor-not-allowed'
          }`}
        >
          <Undo2 className="w-4 h-4" />
        </button>

        <button
          onClick={() => store.redo()}
          disabled={!canRedo}
          title="Redo (Ctrl+Y)"
          className={`p-1.5 rounded-md transition-colors ${
            canRedo
              ? 'text-zinc-300 hover:text-white hover:bg-zinc-800'
              : 'text-zinc-600 cursor-not-allowed'
          }`}
        >
          <Redo2 className="w-4 h-4" />
        </button>

        <div className="w-px h-4 bg-zinc-800 mx-1" />

        <button
          onClick={onAutoLayout}
          title="Auto-Layout Graph (Web Worker)"
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-indigo-300 hover:text-indigo-200 hover:bg-indigo-950/40 rounded-md transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Auto Layout</span>
        </button>

        <div className="w-px h-4 bg-zinc-800 mx-1" />

        <button
          onClick={onClear}
          title="Clear Canvas"
          className="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-red-950/20 rounded-md transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Right: Real-time Presence & Share */}
      <div className="flex items-center gap-3">
        <div className="flex items-center -space-x-1.5">
          <div
            className="w-7 h-7 rounded-full bg-indigo-500 border-2 border-zinc-900 flex items-center justify-center text-[11px] font-bold text-white"
            title="You (Local Client)"
          >
            Y
          </div>
          <div
            className="w-7 h-7 rounded-full bg-emerald-500 border-2 border-zinc-900 flex items-center justify-center text-[11px] font-bold text-white"
            title="Peer: Alice"
          >
            A
          </div>
          <div
            className="w-7 h-7 rounded-full bg-amber-500 border-2 border-zinc-900 flex items-center justify-center text-[11px] font-bold text-white"
            title="Peer: Bob"
          >
            B
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2 py-1 bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-xs rounded-md">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>CRDT Connected</span>
        </div>
      </div>
    </header>
  );
};
