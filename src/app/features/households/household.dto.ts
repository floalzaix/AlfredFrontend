import { z } from "zod";

export const CreateHouseholdRequestSchema = z.object({
  name: z.string().trim().min(1).max(100),
});

export const HouseholdResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  invitationCode: z.string().nullable(),
  createdAt: z.string(),
  role: z.literal("Admin"),
});

export const HouseholdListItemSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  createdAt: z.string(),
  role: z.enum(["Admin", "Member"]),
});

export const HouseholdListSchema = z.array(HouseholdListItemSchema);

export type CreateHouseholdRequest = z.infer<typeof CreateHouseholdRequestSchema>;
export type HouseholdResponse = z.infer<typeof HouseholdResponseSchema>;
export type HouseholdListItem = z.infer<typeof HouseholdListItemSchema>;

// FOY-03: body of PUT /households/{id} (admin only).
export const UpdateHouseholdRequestSchema = z.object({
  name: z.string().trim().min(1).max(100),
});

export type UpdateHouseholdRequest = z.infer<typeof UpdateHouseholdRequestSchema>;
