import { z } from "zod";

//
//   Requests
//

// PIE-01 (POST) and PIE-05 (PATCH) share the same body.
export const RoomNameRequestSchema = z.object({
  name: z.string().trim().min(1).max(100),
});

//
//   Responses
//

export const RoomResponseSchema = z.object({
  id: z.string().uuid(),
  householdId: z.string().uuid(),
  name: z.string(),
});

// PIE-02: item of GET /households/{householdId}/rooms.
export const RoomSummarySchema = RoomResponseSchema.extend({
  deviceCount: z.number().int().nonnegative(),
});

export const RoomSummaryListSchema = z.array(RoomSummarySchema);

//
//   Types
//

export type RoomNameRequest = z.infer<typeof RoomNameRequestSchema>;
export type RoomResponse = z.infer<typeof RoomResponseSchema>;
export type RoomSummary = z.infer<typeof RoomSummarySchema>;
