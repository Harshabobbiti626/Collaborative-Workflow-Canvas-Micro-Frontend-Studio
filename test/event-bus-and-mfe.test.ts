import { describe, it, expect, beforeEach } from 'vitest';
import { PluginRegistry } from '../packages/shared-contracts/src/models/registry';
import { TypedEventBus } from '../packages/shared-contracts/src/events/event-bus';

describe('Micro-Frontend Plugin Registry & Cross-MFE Event Contracts', () => {
  let registry: PluginRegistry;
  let eventBus: TypedEventBus;

  beforeEach(() => {
    registry = PluginRegistry.getInstance();
    eventBus = TypedEventBus.getInstance();
    registry.clear();
    eventBus.clear();
  });

  it('validates and registers a valid Module Federation 2.0 plugin manifest', () => {
    const validManifest = {
      id: 'mfe-analytics-panel',
      name: 'Real-Time Analytics Inspector',
      version: '1.0.0',
      description: 'Telemetry and execution bottleneck inspector remote',
      remoteEntry: 'http://localhost:3002/mf-manifest.json',
      remoteScope: 'mfe_analytics',
      exposedModule: './AnalyticsPanel',
      slot: 'sidebar_panel',
      permissions: ['read_canvas'],
    };

    const registered = registry.register(validManifest);
    expect(registered.id).toBe('mfe-analytics-panel');
    expect(registry.get('mfe-analytics-panel')).toBeDefined();

    const sidebarPlugins = registry.getBySlot('sidebar_panel');
    expect(sidebarPlugins.length).toBe(1);
    expect(sidebarPlugins[0]!.id).toBe('mfe-analytics-panel');
  });

  it('rejects invalid plugin manifests with missing remote URLs or unknown slots', () => {
    const invalidManifest = {
      id: 'bad-plugin',
      name: 'Bad Plugin',
      version: '1.0.0',
      remoteEntry: 'not-a-valid-url',
      remoteScope: 'bad_scope',
      exposedModule: './BadModule',
      slot: 'invalid_slot_name',
    };

    expect(() => registry.register(invalidManifest)).toThrow();
  });

  it('preserves typed payload integrity during cross-MFE workflow status events', () => {
    let capturedStatus: string | null = null;
    let capturedNodeId: string | null = null;

    eventBus.on('workflow:execution:status', (payload) => {
      capturedNodeId = payload.nodeId;
      capturedStatus = payload.status;
    });

    eventBus.emit('workflow:execution:status', {
      nodeId: 'node-exec-101',
      status: 'success',
      durationMs: 84,
    });

    expect(capturedNodeId).toBe('node-exec-101');
    expect(capturedStatus).toBe('success');
  });
});
