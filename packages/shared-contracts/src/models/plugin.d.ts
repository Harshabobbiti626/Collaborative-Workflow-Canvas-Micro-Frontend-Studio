import { z } from 'zod';
export declare const PluginSlotSchema: z.ZodEnum<["sidebar_panel", "canvas_node", "toolbar_action", "bottom_dock"]>;
export type PluginSlot = z.infer<typeof PluginSlotSchema>;
export declare const PluginPermissionSchema: z.ZodEnum<["read_canvas", "write_canvas", "execute_node", "network"]>;
export type PluginPermission = z.infer<typeof PluginPermissionSchema>;
export declare const PluginManifestSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    version: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    remoteEntry: z.ZodString;
    remoteScope: z.ZodString;
    exposedModule: z.ZodString;
    slot: z.ZodEnum<["sidebar_panel", "canvas_node", "toolbar_action", "bottom_dock"]>;
    permissions: z.ZodDefault<z.ZodArray<z.ZodEnum<["read_canvas", "write_canvas", "execute_node", "network"]>, "many">>;
}, "strip", z.ZodTypeAny, {
    id: string;
    name: string;
    version: string;
    remoteEntry: string;
    remoteScope: string;
    exposedModule: string;
    slot: "sidebar_panel" | "canvas_node" | "toolbar_action" | "bottom_dock";
    permissions: ("read_canvas" | "write_canvas" | "execute_node" | "network")[];
    description?: string | undefined;
}, {
    id: string;
    name: string;
    version: string;
    remoteEntry: string;
    remoteScope: string;
    exposedModule: string;
    slot: "sidebar_panel" | "canvas_node" | "toolbar_action" | "bottom_dock";
    description?: string | undefined;
    permissions?: ("read_canvas" | "write_canvas" | "execute_node" | "network")[] | undefined;
}>;
export type PluginManifest = z.infer<typeof PluginManifestSchema>;
//# sourceMappingURL=plugin.d.ts.map