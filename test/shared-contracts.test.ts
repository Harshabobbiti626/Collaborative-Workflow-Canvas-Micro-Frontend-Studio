import { describe, it, expect, beforeEach } from 'vitest';
import {
  CanvasNodeSchema,
  CanvasEdgeSchema,
  screenToWorld,
  worldToScreen,
  rectToBoundingBox,
  doBoxesIntersect,
  calculateBezierCurve,
  TypedEventBus,
} from '../packages/shared-contracts/src';

describe('Shared Contracts & Spatial Math', () => {
  describe('Spatial Geometry & Transforms', () => {
    const transform = { panX: 100, panY: 50, zoom: 2.0 };

    it('transforms screen point to world point accurately', () => {
      const screenPt = { x: 300, y: 250 };
      const worldPt = screenToWorld(screenPt, transform);
      expect(worldPt).toEqual({ x: 100, y: 100 });
    });

    it('transforms world point to screen point reversibly', () => {
      const worldPt = { x: 100, y: 100 };
      const screenPt = worldToScreen(worldPt, transform);
      expect(screenPt).toEqual({ x: 300, y: 250 });
    });

    it('detects bounding box intersections for spatial culling', () => {
      const boxA = rectToBoundingBox({ x: 0, y: 0, width: 100, height: 100 });
      const boxB = rectToBoundingBox({ x: 50, y: 50, width: 100, height: 100 });
      const boxC = rectToBoundingBox({ x: 200, y: 200, width: 50, height: 50 });

      expect(doBoxesIntersect(boxA, boxB)).toBe(true);
      expect(doBoxesIntersect(boxA, boxC)).toBe(false);
    });

    it('calculates smooth bezier control points with positive offset', () => {
      const source = { x: 0, y: 0 };
      const target = { x: 200, y: 100 };
      const curve = calculateBezierCurve(source, target);

      expect(curve.source).toEqual(source);
      expect(curve.target).toEqual(target);
      expect(curve.cp1.x).toBeGreaterThan(source.x);
      expect(curve.cp2.x).toBeLessThan(target.x);
    });
  });

  describe('Zod Schema Validations', () => {
    it('validates a correct CanvasNode model', () => {
      const validNode = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        type: 'workflow_step',
        title: 'Send Notification Email',
        position: { x: 150, y: 200 },
        dimension: { width: 220, height: 90 },
        zIndex: 1,
        status: 'idle',
        ports: [
          { id: 'p1', type: 'input', position: 'left' },
          { id: 'p2', type: 'output', position: 'right' },
        ],
        data: { retryCount: 3 },
      };

      const result = CanvasNodeSchema.safeParse(validNode);
      expect(result.success).toBe(true);
    });

    it('rejects invalid node dimensions or malformed UUIDs', () => {
      const invalidNode = {
        id: 'not-a-uuid',
        type: 'workflow_step',
        title: 'Bad Node',
        position: { x: 0, y: 0 },
        dimension: { width: -100, height: 0 }, // invalid negative dimension
      };

      const result = CanvasNodeSchema.safeParse(invalidNode);
      expect(result.success).toBe(false);
    });

    it('validates a valid CanvasEdge model', () => {
      const validEdge = {
        id: '123e4567-e89b-12d3-a456-426614174001',
        sourceNodeId: '123e4567-e89b-12d3-a456-426614174000',
        sourcePortId: 'p2',
        targetNodeId: '123e4567-e89b-12d3-a456-426614174002',
        targetPortId: 'p1',
        type: 'bezier',
        label: 'onSuccess',
        color: '#10b981',
      };

      const result = CanvasEdgeSchema.safeParse(validEdge);
      expect(result.success).toBe(true);
    });
  });

  describe('Typed Cross-MFE Event Bus', () => {
    const eventBus = TypedEventBus.getInstance();

    beforeEach(() => {
      eventBus.clear();
    });

    it('delivers typed events across subscriptions', () => {
      let receivedNodeId: string | null = null;

      const unsubscribe = eventBus.on('canvas:node:selected', (payload) => {
        receivedNodeId = payload.nodeId;
      });

      eventBus.emit('canvas:node:selected', {
        nodeId: 'node-test-123',
        node: null,
      });

      expect(receivedNodeId).toBe('node-test-123');

      // Unsubscribe cleanly
      unsubscribe();
      eventBus.emit('canvas:node:selected', {
        nodeId: 'node-test-456',
        node: null,
      });

      expect(receivedNodeId).toBe('node-test-123');
    });
  });
});
