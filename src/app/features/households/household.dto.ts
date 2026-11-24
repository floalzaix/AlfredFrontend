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

export type CreateHouseholdRequest = z.infer<typeof CreateHouseholdRequestSchema>;
export type HouseholdResponse = z.infer<typeof HouseholdResponseSchema>;
