import { z } from 'zod';
export declare const NodePortSchema: z.ZodObject<{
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
}>;
export type NodePort = z.infer<typeof NodePortSchema>;
export declare const CanvasNodeSchema: z.ZodObject<{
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
export type CanvasNode = z.infer<typeof CanvasNodeSchema>;
export declare const CanvasEdgeSchema: z.ZodObject<{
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
export type CanvasEdge = z.infer<typeof CanvasEdgeSchema>;
export declare const CanvasGraphSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    nodes: z.ZodRecord<z.ZodString, z.ZodObject<{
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
    edges: z.ZodRecord<z.ZodString, z.ZodObject<{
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
    }>>;
    version: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    id: string;
    name: string;
    nodes: Record<string, {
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
    }>;
    edges: Record<string, {
        id: string;
        type: "bezier" | "orthogonal" | "straight";
        sourceNodeId: string;
        sourcePortId: string;
        targetNodeId: string;
        targetPortId: string;
        color: string;
        animated: boolean;
        label?: string | undefined;
    }>;
    version: number;
}, {
    id: string;
    name: string;
    nodes: Record<string, {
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
    edges: Record<string, {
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
    version: number;
}>;
export type CanvasGraph = z.infer<typeof CanvasGraphSchema>;
//# sourceMappingURL=canvas.d.ts.map