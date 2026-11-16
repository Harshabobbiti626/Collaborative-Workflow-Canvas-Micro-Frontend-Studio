import { z } from 'zod';
export declare const UserInfoSchema: z.ZodObject<{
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
export type UserInfo = z.infer<typeof UserInfoSchema>;
export declare const UserPresenceSchema: z.ZodObject<{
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
}>;
export type UserPresence = z.infer<typeof UserPresenceSchema>;
//# sourceMappingURL=presence.d.ts.map