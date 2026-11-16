import React, { useState, useEffect } from 'react';
import { TypedEventBus, type CanvasNode, type NodePort } from '@studio/shared-contracts';
import { Activity, Cpu, Clock, CheckCircle2, Layers } from 'lucide-react';

export const AnalyticsPanel: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<CanvasNode | null>(null);
  const [nodeMetrics, setNodeMetrics] = useState<{
    executionTimeMs: number;
    memoryUsageMb: number;
    status: string;
    errorRate: number;
  }>({
    executionTimeMs: 42,
    memoryUsageMb: 12.4,
    status: 'idle',
    errorRate: 0.02,
  });

  useEffect(() => {
    const eventBus = TypedEventBus.getInstance();
    const unsubscribe = eventBus.on('canvas:node:selected', ({ node }) => {
      setSelectedNode(node);
      if (node) {
        // Generate simulated live telemetry based on selected node
        setNodeMetrics({
          executionTimeMs: Math.floor(20 + Math.random() * 80),
          memoryUsageMb: +(8 + Math.random() * 15).toFixed(1),
          status: node.status,
          errorRate: +(Math.random() * 0.05).toFixed(3),
        });
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="flex flex-col h-full bg-zinc-900 border-l border-zinc-800 text-zinc-100 p-4 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center gap-2 pb-3 border-b border-zinc-800 mb-4">
        <Activity className="w-5 h-5 text-indigo-400" />
        <h2 className="text-sm font-semibold tracking-wide uppercase text-zinc-300">
          Analytics & Inspector
        </h2>
        <span className="ml-auto text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-500/30">
          Remote MFE 2.0
        </span>
      </div>

      {selectedNode ? (
        <div className="space-y-4">
          {/* Node Metadata Card */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-zinc-400 uppercase tracking-wider font-mono">
                {selectedNode.type}
              </span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                  selectedNode.status === 'success'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : selectedNode.status === 'running'
                    ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                    : selectedNode.status === 'failed'
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                    : 'bg-zinc-800 text-zinc-400'
                }`}
              >
                {selectedNode.status}
              </span>
            </div>
            <h3 className="text-sm font-medium text-zinc-100">{selectedNode.title}</h3>
            <p className="text-[11px] text-zinc-500 font-mono mt-1 truncate">ID: {selectedNode.id}</p>
          </div>

          {/* Telemetry Metrics Grid */}
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-zinc-950 border border-zinc-800 p-3 rounded-lg">
              <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                <span>Execution</span>
              </div>
              <div className="text-lg font-bold text-zinc-100">{nodeMetrics.executionTimeMs} ms</div>
              <div className="text-[10px] text-emerald-400 mt-0.5">p95 Latency</div>
            </div>

            <div className="bg-zinc-950 border border-zinc-800 p-3 rounded-lg">
              <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
                <Cpu className="w-3.5 h-3.5 text-sky-400" />
                <span>Memory</span>
              </div>
              <div className="text-lg font-bold text-zinc-100">{nodeMetrics.memoryUsageMb} MB</div>
              <div className="text-[10px] text-zinc-500 mt-0.5">Heap footprint</div>
            </div>
          </div>

          {/* Topology Details */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-3">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400 mb-2">
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>Port Connectivity</span>
            </div>
            <div className="text-xs text-zinc-300 space-y-1">
              <div className="flex justify-between">
                <span className="text-zinc-500">Inputs:</span>
                <span>{selectedNode.ports.filter((p: NodePort) => p.type === 'input').length} handles</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Outputs:</span>
                <span>{selectedNode.ports.filter((p: NodePort) => p.type === 'output').length} handles</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Position:</span>
                <span className="font-mono text-[11px]">
                  ({selectedNode.position.x}, {selectedNode.position.y})
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-64 text-center text-zinc-500 px-4">
          <Layers className="w-8 h-8 text-zinc-700 mb-2 stroke-[1.5]" />
          <p className="text-xs font-medium text-zinc-400">No Node Selected</p>
          <p className="text-[11px] text-zinc-600 mt-1">
            Click any workflow step or connector on the canvas to inspect real-time performance telemetry.
          </p>
        </div>
      )}

      {/* Global Health Check footer */}
      <div className="mt-auto pt-4 border-t border-zinc-800/80">
        <div className="flex items-center justify-between text-[11px] text-zinc-400">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>MFE Boundary Active</span>
          </div>
          <span className="font-mono text-[10px] text-zinc-500">Zod Contract v1</span>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPanel;
