import { z } from 'zod';

export const PluginSlotSchema = z.enum([
  'sidebar_panel',
  'canvas_node',
  'toolbar_action',
  'bottom_dock',
]);
export type PluginSlot = z.infer<typeof PluginSlotSchema>;

export const PluginPermissionSchema = z.enum([
  'read_canvas',
  'write_canvas',
  'execute_node',
  'network',
]);
export type PluginPermission = z.infer<typeof PluginPermissionSchema>;

export const PluginManifestSchema = z.object({
  id: z.string(),
  name: z.string(),
  version: z.string(),
  description: z.string().optional(),
  remoteEntry: z.string().url(),
  remoteScope: z.string(),
  exposedModule: z.string(),
  slot: PluginSlotSchema,
  permissions: z.array(PluginPermissionSchema).default([]),
});
export type PluginManifest = z.infer<typeof PluginManifestSchema>;
