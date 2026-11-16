import { z } from 'zod';
export const UserInfoSchema = z.object({
    id: z.string(),
    name: z.string(),
    email: z.string().email().optional(),
    avatar: z.string().url().optional(),
    color: z.string(),
});
export const UserPresenceSchema = z.object({
    clientId: z.number(),
    user: UserInfoSchema,
    cursor: z
        .object({
        x: z.number(),
        y: z.number(),
    })
        .nullable(),
    selection: z.array(z.string()).default([]),
    viewport: z
        .object({
        panX: z.number(),
        panY: z.number(),
        zoom: z.number(),
    })
        .optional(),
    lastActive: z.number(),
});
//# sourceMappingURL=presence.js.map