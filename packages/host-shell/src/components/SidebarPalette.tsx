import React from 'react';
import {
  MousePointer,
  Hand,
  Play,
  Cog,
  GitBranch,
  Database,
  Globe,
  Plus,
} from 'lucide-react';
import { useCanvasUIStore } from '@studio/canvas-engine';
import type { CanvasNode } from '@studio/shared-contracts';

interface SidebarPaletteProps {
  onAddNode: (type: CanvasNode['type'], title: string) => void;
}

export const SidebarPalette: React.FC<SidebarPaletteProps> = ({ onAddNode }) => {
  const { toolMode, setToolMode } = useCanvasUIStore();

  const nodeTemplates: Array<{
    type: CanvasNode['type'];
    title: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
  }> = [
    {
      type: 'trigger',
      title: 'HTTP Webhook',
      description: 'Incoming REST / Webhook event',
      icon: Play,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    },
    {
      type: 'workflow_step',
      title: 'Transform Step',
      description: 'Execute payload business logic',
      icon: Cog,
      color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    },
    {
      type: 'decision',
      title: 'Condition Branch',
      description: 'Evaluate boolean router rules',
      icon: GitBranch,
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    },
    {
      type: 'database_query',
      title: 'Database Query',
      description: 'ACID transactional data operation',
      icon: Database,
      color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    },
    {
      type: 'mfe_container',
      title: 'Micro-Frontend Node',
      description: 'Federated remote plugin widget',
      icon: Globe,
      color: 'text-pink-400 bg-pink-500/10 border-pink-500/20',
    },
  ];

  return (
    <aside className="w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col h-full select-none">
      {/* Tool Selector */}
      <div className="p-3 border-b border-zinc-800">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2">
          Canvas Tool
        </div>
        <div className="grid grid-cols-2 gap-1.5 bg-zinc-950 p-1 rounded-lg border border-zinc-800">
          <button
            onClick={() => setToolMode('select')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              toolMode === 'select'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <MousePointer className="w-3.5 h-3.5" />
            <span>Select</span>
          </button>
          <button
            onClick={() => setToolMode('hand')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              toolMode === 'hand'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Hand className="w-3.5 h-3.5" />
            <span>Hand</span>
          </button>
        </div>
      </div>

      {/* Node Catalog */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2">
          Workflow Nodes
        </div>

        {nodeTemplates.map((template) => {
          const Icon = template.icon;
          return (
            <div
              key={template.type}
              onClick={() => onAddNode(template.type, template.title)}
              className="group flex items-start gap-3 p-2.5 rounded-lg border border-zinc-800 bg-zinc-950/60 hover:bg-zinc-800/60 hover:border-zinc-700 cursor-pointer transition-all active:scale-[0.98]"
            >
              <div className={`p-2 rounded-md border ${template.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium text-zinc-200 group-hover:text-white flex items-center justify-between">
                  <span>{template.title}</span>
                  <Plus className="w-3.5 h-3.5 text-zinc-600 group-hover:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="text-[11px] text-zinc-500 truncate mt-0.5">{template.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
};
