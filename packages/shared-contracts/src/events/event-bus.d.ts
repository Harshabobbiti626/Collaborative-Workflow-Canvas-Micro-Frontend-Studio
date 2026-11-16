import { z } from 'zod';
export declare const CrossMfeEvents: {
    'canvas:node:selected': z.ZodObject<{
        nodeId: z.ZodNullable<z.ZodString>;
        node: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            type: z.ZodEnum<["workflow_step", "decision", "trigger", "mfe_container", "database_query", "api_gateway"]>;
            title: z.ZodString;
            subtitle: z.ZodOptional<z.ZodString>;
            position: z.ZodObject<{
                x: z.ZodNumber;
                y: z.ZodNumber;
            }, "strip", z.ZodTypeAny, {
                x: number;
                y: number;
            }, {
                x: number;
                y: number;
            }>;
            dimension: z.ZodObject<{
                width: z.ZodNumber;
                height: z.ZodNumber;
            }, "strip", z.ZodTypeAny, {
                width: number;
                height: number;
            }, {
                width: number;
                height: number;
            }>;
            zIndex: z.ZodDefault<z.ZodNumber>;
            locked: z.ZodDefault<z.ZodBoolean>;
            status: z.ZodDefault<z.ZodEnum<["idle", "running", "success", "failed"]>>;
            ports: z.ZodDefault<z.ZodArray<z.ZodObject<{
                id: z.ZodString;
                type: z.ZodEnum<["input", "output"]>;
                position: z.ZodEnum<["top", "right", "bottom", "left"]>;
                label: z.ZodOptional<z.ZodString>;
            }, "strip", z.ZodTypeAny, {
                id: string;
                type: "input" | "output";
                position: "top" | "right" | "bottom" | "left";
                label?: string | undefined;
            }, {
                id: string;
                type: "input" | "output";
                position: "top" | "right" | "bottom" | "left";
                label?: string | undefined;
            }>, "many">>;
            data: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            type: "workflow_step" | "decision" | "trigger" | "mfe_container" | "database_query" | "api_gateway";
            status: "idle" | "running" | "success" | "failed";
            position: {
                x: number;
                y: number;
            };
            title: string;
            dimension: {
                width: number;
                height: number;
            };
            zIndex: number;
            locked: boolean;
            ports: {
                id: string;
                type: "input" | "output";
                position: "top" | "right" | "bottom" | "left";
                label?: string | undefined;
            }[];
            data: Record<string, unknown>;
            subtitle?: string | undefined;
        }, {
            id: string;
            type: "workflow_step" | "decision" | "trigger" | "mfe_container" | "database_query" | "api_gateway";
            position: {
                x: number;
                y: number;
            };
            title: string;
            dimension: {
                width: number;
                height: number;
            };
            status?: "idle" | "running" | "success" | "failed" | undefined;
            subtitle?: string | undefined;
            zIndex?: number | undefined;
            locked?: boolean | undefined;
            ports?: {
                id: string;
                type: "input" | "output";
                position: "top" | "right" | "bottom" | "left";
                label?: string | undefined;
            }[] | undefined;
            data?: Record<string, unknown> | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        nodeId: string | null;
        node: {
            id: string;
            type: "workflow_step" | "decision" | "trigger" | "mfe_container" | "database_query" | "api_gateway";
            status: "idle" | "running" | "success" | "failed";
            position: {
                x: number;
                y: number;
            };
            title: string;
            dimension: {
                width: number;
                height: number;
            };
            zIndex: number;
            locked: boolean;
            ports: {
                id: string;
                type: "input" | "output";
                position: "top" | "right" | "bottom" | "left";
                label?: string | undefined;
            }[];
            data: Record<string, unknown>;
            subtitle?: string | undefined;
        } | null;
    }, {
        nodeId: string | null;
        node: {
            id: string;
            type: "workflow_step" | "decision" | "trigger" | "mfe_container" | "database_query" | "api_gateway";
            position: {
                x: number;
                y: number;
            };
            title: string;
            dimension: {
                width: number;
                height: number;
            };
            status?: "idle" | "running" | "success" | "failed" | undefined;
            subtitle?: string | undefined;
            zIndex?: number | undefined;
            locked?: boolean | undefined;
            ports?: {
                id: string;
                type: "input" | "output";
                position: "top" | "right" | "bottom" | "left";
                label?: string | undefined;
            }[] | undefined;
            data?: Record<string, unknown> | undefined;
        } | null;
    }>;
    'canvas:node:created': z.ZodObject<{
        node: z.ZodObject<{
            id: z.ZodString;
            type: z.ZodEnum<["workflow_step", "decision", "trigger", "mfe_container", "database_query", "api_gateway"]>;
            title: z.ZodString;
            subtitle: z.ZodOptional<z.ZodString>;
            position: z.ZodObject<{
                x: z.ZodNumber;
                y: z.ZodNumber;
            }, "strip", z.ZodTypeAny, {
                x: number;
                y: number;
            }, {
                x: number;
                y: number;
            }>;
            dimension: z.ZodObject<{
                width: z.ZodNumber;
                height: z.ZodNumber;
            }, "strip", z.ZodTypeAny, {
                width: number;
                height: number;
            }, {
                width: number;
                height: number;
            }>;
            zIndex: z.ZodDefault<z.ZodNumber>;
            locked: z.ZodDefault<z.ZodBoolean>;
            status: z.ZodDefault<z.ZodEnum<["idle", "running", "success", "failed"]>>;
            ports: z.ZodDefault<z.ZodArray<z.ZodObject<{
                id: z.ZodString;
                type: z.ZodEnum<["input", "output"]>;
                position: z.ZodEnum<["top", "right", "bottom", "left"]>;
                label: z.ZodOptional<z.ZodString>;
            }, "strip", z.ZodTypeAny, {
                id: string;
                type: "input" | "output";
                position: "top" | "right" | "bottom" | "left";
                label?: string | undefined;
            }, {
                id: string;
                type: "input" | "output";
                position: "top" | "right" | "bottom" | "left";
                label?: string | undefined;
            }>, "many">>;
            data: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            type: "workflow_step" | "decision" | "trigger" | "mfe_container" | "database_query" | "api_gateway";
            status: "idle" | "running" | "success" | "failed";
            position: {
                x: number;
                y: number;
            };
            title: string;
            dimension: {
                width: number;
                height: number;
            };
            zIndex: number;
            locked: boolean;
            ports: {
                id: string;
                type: "input" | "output";
                position: "top" | "right" | "bottom" | "left";
                label?: string | undefined;
            }[];
            data: Record<string, unknown>;
            subtitle?: string | undefined;
        }, {
            id: string;
            type: "workflow_step" | "decision" | "trigger" | "mfe_container" | "database_query" | "api_gateway";
            position: {
                x: number;
                y: number;
            };
            title: string;
            dimension: {
                width: number;
                height: number;
            };
            status?: "idle" | "running" | "success" | "failed" | undefined;
            subtitle?: string | undefined;
            zIndex?: number | undefined;
            locked?: boolean | undefined;
            ports?: {
                id: string;
                type: "input" | "output";
                position: "top" | "right" | "bottom" | "left";
                label?: string | undefined;
            }[] | undefined;
            data?: Record<string, unknown> | undefined;
        }>;
    }, "strip", z.ZodTypeAny, {
        node: {
            id: string;
            type: "workflow_step" | "decision" | "trigger" | "mfe_container" | "database_query" | "api_gateway";
            status: "idle" | "running" | "success" | "failed";
            position: {
                x: number;
                y: number;
            };
            title: string;
            dimension: {
                width: number;
                height: number;
            };
            zIndex: number;
            locked: boolean;
            ports: {
                id: string;
                type: "input" | "output";
                position: "top" | "right" | "bottom" | "left";
                label?: string | undefined;
            }[];
            data: Record<string, unknown>;
            subtitle?: string | undefined;
        };
    }, {
        node: {
            id: string;
            type: "workflow_step" | "decision" | "trigger" | "mfe_container" | "database_query" | "api_gateway";
            position: {
                x: number;
                y: number;
            };
            title: string;
            dimension: {
                width: number;
                height: number;
            };
            status?: "idle" | "running" | "success" | "failed" | undefined;
            subtitle?: string | undefined;
            zIndex?: number | undefined;
            locked?: boolean | undefined;
            ports?: {
                id: string;
                type: "input" | "output";
                position: "top" | "right" | "bottom" | "left";
                label?: string | undefined;
            }[] | undefined;
            data?: Record<string, unknown> | undefined;
        };
    }>;
    'canvas:node:deleted': z.ZodObject<{
        nodeId: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        nodeId: string;
    }, {
        nodeId: string;
    }>;
    'canvas:edge:created': z.ZodObject<{
        edge: z.ZodObject<{
            id: z.ZodString;
            sourceNodeId: z.ZodString;
            sourcePortId: z.ZodString;
            targetNodeId: z.ZodString;
            targetPortId: z.ZodString;
            type: z.ZodDefault<z.ZodEnum<["bezier", "orthogonal", "straight"]>>;
            label: z.ZodOptional<z.ZodString>;
            color: z.ZodDefault<z.ZodString>;
            animated: z.ZodDefault<z.ZodBoolean>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            type: "bezier" | "orthogonal" | "straight";
            sourceNodeId: string;
            sourcePortId: string;
            targetNodeId: string;
            targetPortId: string;
            color: string;
            animated: boolean;
            label?: string | undefined;
        }, {
            id: string;
            sourceNodeId: string;
            sourcePortId: string;
            targetNodeId: string;
            targetPortId: string;
            type?: "bezier" | "orthogonal" | "straight" | undefined;
            label?: string | undefined;
            color?: string | undefined;
            animated?: boolean | undefined;
        }>;
    }, "strip", z.ZodTypeAny, {
        edge: {
            id: string;
            type: "bezier" | "orthogonal" | "straight";
            sourceNodeId: string;
            sourcePortId: string;
            targetNodeId: string;
            targetPortId: string;
            color: string;
            animated: boolean;
            label?: string | undefined;
        };
    }, {
        edge: {
            id: string;
            sourceNodeId: string;
            sourcePortId: string;
            targetNodeId: string;
            targetPortId: string;
            type?: "bezier" | "orthogonal" | "straight" | undefined;
            label?: string | undefined;
            color?: string | undefined;
            animated?: boolean | undefined;
        };
    }>;
    'canvas:selection:cleared': z.ZodObject<{}, "strip", z.ZodTypeAny, {}, {}>;
    'canvas:graph:layout_requested': z.ZodObject<{
        direction: z.ZodDefault<z.ZodEnum<["TB", "LR", "BT", "RL"]>>;
    }, "strip", z.ZodTypeAny, {
        direction: "TB" | "LR" | "BT" | "RL";
    }, {
        direction?: "TB" | "LR" | "BT" | "RL" | undefined;
    }>;
    'canvas:viewport:changed': z.ZodObject<{
        panX: z.ZodNumber;
        panY: z.ZodNumber;
        zoom: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        panX: number;
        panY: number;
        zoom: number;
    }, {
        panX: number;
        panY: number;
        zoom: number;
    }>;
    'collaboration:presence:updated': z.ZodObject<{
        presences: z.ZodArray<z.ZodObject<{
            clientId: z.ZodNumber;
            user: z.ZodObject<{
                id: z.ZodString;
                name: z.ZodString;
                email: z.ZodOptional<z.ZodString>;
                avatar: z.ZodOptional<z.ZodString>;
                color: z.ZodString;
            }, "strip", z.ZodTypeAny, {
                id: string;
                color: string;
                name: string;
                email?: string | undefined;
                avatar?: string | undefined;
            }, {
                id: string;
                color: string;
                name: string;
                email?: string | undefined;
                avatar?: string | undefined;
            }>;
            cursor: z.ZodNullable<z.ZodObject<{
                x: z.ZodNumber;
                y: z.ZodNumber;
            }, "strip", z.ZodTypeAny, {
                x: number;
                y: number;
            }, {
                x: number;
                y: number;
            }>>;
            selection: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            viewport: z.ZodOptional<z.ZodObject<{
                panX: z.ZodNumber;
                panY: z.ZodNumber;
                zoom: z.ZodNumber;
            }, "strip", z.ZodTypeAny, {
                panX: number;
                panY: number;
                zoom: number;
            }, {
                panX: number;
                panY: number;
                zoom: number;
            }>>;
            lastActive: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            clientId: number;
            user: {
                id: string;
                color: string;
                name: string;
                email?: string | undefined;
                avatar?: string | undefined;
            };
            cursor: {
                x: number;
                y: number;
            } | null;
            selection: string[];
            lastActive: number;
            viewport?: {
                panX: number;
                panY: number;
                zoom: number;
            } | undefined;
        }, {
            clientId: number;
            user: {
                id: string;
                color: string;
                name: string;
                email?: string | undefined;
                avatar?: string | undefined;
            };
            cursor: {
                x: number;
                y: number;
            } | null;
            lastActive: number;
            selection?: string[] | undefined;
            viewport?: {
                panX: number;
                panY: number;
                zoom: number;
            } | undefined;
        }>, "many">;
    }, "strip", z.ZodTypeAny, {
        presences: {
            clientId: number;
            user: {
                id: string;
                color: string;
                name: string;
                email?: string | undefined;
                avatar?: string | undefined;
            };
            cursor: {
                x: number;
                y: number;
            } | null;
            selection: string[];
            lastActive: number;
            viewport?: {
                panX: number;
                panY: number;
                zoom: number;
            } | undefined;
        }[];
    }, {
        presences: {
            clientId: number;
            user: {
                id: string;
                color: string;
                name: string;
                email?: string | undefined;
                avatar?: string | undefined;
            };
            cursor: {
                x: number;
                y: number;
            } | null;
            lastActive: number;
            selection?: string[] | undefined;
            viewport?: {
                panX: number;
                panY: number;
                zoom: number;
            } | undefined;
        }[];
    }>;
    'plugin:analytics:inspect_node': z.ZodObject<{
        nodeId: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        nodeId: string;
    }, {
        nodeId: string;
    }>;
    'workflow:execution:status': z.ZodObject<{
        nodeId: z.ZodString;
        status: z.ZodEnum<["idle", "running", "success", "failed"]>;
        durationMs: z.ZodOptional<z.ZodNumber>;
        error: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        status: "idle" | "running" | "success" | "failed";
        nodeId: string;
        durationMs?: number | undefined;
        error?: string | undefined;
    }, {
        status: "idle" | "running" | "success" | "failed";
        nodeId: string;
        durationMs?: number | undefined;
        error?: string | undefined;
    }>;
};
export type EventMap = {
    [K in keyof typeof CrossMfeEvents]: z.infer<(typeof CrossMfeEvents)[K]>;
};
export type EventCallback<T> = (payload: T) => void;
/**
 * Cross-MFE Typed Event Bus
 * Enforces contract validation at runtime across Module Federation boundaries
 */
export declare class TypedEventBus {
    private static instance;
    private listeners;
    private constructor();
    static getInstance(): TypedEventBus;
    on<K extends keyof EventMap>(event: K, callback: EventCallback<EventMap[K]>): () => void;
    emit<K extends keyof EventMap>(event: K, payload: EventMap[K]): void;
    clear(): void;
}
//# sourceMappingURL=event-bus.d.ts.map