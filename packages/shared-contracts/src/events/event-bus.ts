import { z } from 'zod';
import { CanvasNodeSchema, CanvasEdgeSchema } from '../models/canvas';
import { UserPresenceSchema } from '../models/presence';

export const CrossMfeEvents = {
  'canvas:node:selected': z.object({
    nodeId: z.string().nullable(),
    node: CanvasNodeSchema.nullable(),
  }),
  'canvas:node:created': z.object({
    node: CanvasNodeSchema,
  }),
  'canvas:node:deleted': z.object({
    nodeId: z.string(),
  }),
  'canvas:edge:created': z.object({
    edge: CanvasEdgeSchema,
  }),
  'canvas:selection:cleared': z.object({}),
  'canvas:graph:layout_requested': z.object({
    direction: z.enum(['TB', 'LR', 'BT', 'RL']).default('TB'),
  }),
  'canvas:viewport:changed': z.object({
    panX: z.number(),
    panY: z.number(),
    zoom: z.number(),
  }),
  'collaboration:presence:updated': z.object({
    presences: z.array(UserPresenceSchema),
  }),
  'plugin:analytics:inspect_node': z.object({
    nodeId: z.string(),
  }),
  'workflow:execution:status': z.object({
    nodeId: z.string(),
    status: z.enum(['idle', 'running', 'success', 'failed']),
    durationMs: z.number().optional(),
    error: z.string().optional(),
  }),
};

export type EventMap = {
  [K in keyof typeof CrossMfeEvents]: z.infer<(typeof CrossMfeEvents)[K]>;
};

export type EventCallback<T> = (payload: T) => void;

/**
 * Cross-MFE Typed Event Bus
 * Enforces contract validation at runtime across Module Federation boundaries
 */
export class TypedEventBus {
  private static instance: TypedEventBus;
  private listeners: Map<string, Set<EventCallback<unknown>>> = new Map();

  private constructor() {}

  public static getInstance(): TypedEventBus {
    // Retain singleton across window / module federation boundary if window exists
    const globalContext = typeof window !== 'undefined' ? (window as unknown as { __STUDIO_EVENT_BUS__?: TypedEventBus }) : null;
    if (globalContext) {
      if (!globalContext.__STUDIO_EVENT_BUS__) {
        globalContext.__STUDIO_EVENT_BUS__ = new TypedEventBus();
      }
      return globalContext.__STUDIO_EVENT_BUS__;
    }

    if (!TypedEventBus.instance) {
      TypedEventBus.instance = new TypedEventBus();
    }
    return TypedEventBus.instance;
  }

  public on<K extends keyof EventMap>(event: K, callback: EventCallback<EventMap[K]>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    const set = this.listeners.get(event)!;
    set.add(callback as EventCallback<unknown>);

    return () => {
      set.delete(callback as EventCallback<unknown>);
      if (set.size === 0) {
        this.listeners.delete(event);
      }
    };
  }

  public emit<K extends keyof EventMap>(event: K, payload: EventMap[K]): void {
    const schema = CrossMfeEvents[event];
    if (schema) {
      const parsed = schema.safeParse(payload);
      if (!parsed.success) {
        console.error(`[EventBus] Validation error for event "${event}":`, parsed.error.format());
        return;
      }
    }

    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach((cb) => {
        try {
          cb(payload);
        } catch (err) {
          console.error(`[EventBus] Error in listener for "${event}":`, err);
        }
      });
    }
  }

  public clear(): void {
    this.listeners.clear();
  }
}
