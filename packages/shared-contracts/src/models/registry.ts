import { PluginManifestSchema, type PluginManifest, type PluginSlot } from './plugin';

/**
 * Enterprise In-Memory Plugin Registry for Module Federation 2.0 Remotes
 */
export class PluginRegistry {
  private static instance: PluginRegistry;
  private plugins: Map<string, PluginManifest> = new Map();

  public static getInstance(): PluginRegistry {
    if (!PluginRegistry.instance) {
      PluginRegistry.instance = new PluginRegistry();
    }
    return PluginRegistry.instance;
  }

  public register(rawManifest: unknown): PluginManifest {
    const manifest = PluginManifestSchema.parse(rawManifest);
    this.plugins.set(manifest.id, manifest);
    return manifest;
  }

  public get(id: string): PluginManifest | undefined {
    return this.plugins.get(id);
  }

  public getBySlot(slot: PluginSlot): PluginManifest[] {
    return Array.from(this.plugins.values()).filter((p) => p.slot === slot);
  }

  public list(): PluginManifest[] {
    return Array.from(this.plugins.values());
  }

  public unregister(id: string): boolean {
    return this.plugins.delete(id);
  }

  public clear(): void {
    this.plugins.clear();
  }
}
