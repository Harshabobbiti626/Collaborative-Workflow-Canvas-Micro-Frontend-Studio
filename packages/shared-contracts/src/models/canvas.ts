import { z } from 'zod';

export const NodePortSchema = z.object({
  id: z.string(),
  type: z.enum(['input', 'output']),
  position: z.enum(['top', 'right', 'bottom', 'left']),
  label: z.string().optional(),
});
export type NodePort = z.infer<typeof NodePortSchema>;

export const CanvasNodeSchema = z.object({
  id: z.string().uuid(),
  type: z.enum([
    'workflow_step',
    'decision',
    'trigger',
    'mfe_container',
    'database_query',
    'api_gateway',
  ]),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
  dimension: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
  }),
  zIndex: z.number().default(0),
  locked: z.boolean().default(false),
  status: z.enum(['idle', 'running', 'success', 'failed']).default('idle'),
  ports: z.array(NodePortSchema).default([]),
  data: z.record(z.unknown()).default({}),
});
export type CanvasNode = z.infer<typeof CanvasNodeSchema>;

export const CanvasEdgeSchema = z.object({
  id: z.string().uuid(),
  sourceNodeId: z.string().uuid(),
  sourcePortId: z.string(),
  targetNodeId: z.string().uuid(),
  targetPortId: z.string(),
  type: z.enum(['bezier', 'orthogonal', 'straight']).default('bezier'),
  label: z.string().optional(),
  color: z.string().default('#6366f1'),
  animated: z.boolean().default(false),
});
export type CanvasEdge = z.infer<typeof CanvasEdgeSchema>;

export const CanvasGraphSchema = z.object({
  id: z.string(),
  name: z.string(),
  nodes: z.record(CanvasNodeSchema),
  edges: z.record(CanvasEdgeSchema),
  version: z.number().int().nonnegative(),
});
export type CanvasGraph = z.infer<typeof CanvasGraphSchema>;
