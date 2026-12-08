import { z } from "zod";

export const InvitationCodeResponseSchema = z.object({
  invitationCode: z.string().length(16),
});

export const JoinedHouseholdResponseSchema = z.object({
  householdId: z.uuid(),
});

export type InvitationCodeResponse = z.infer<typeof InvitationCodeResponseSchema>;
export type JoinedHouseholdResponse = z.infer<typeof JoinedHouseholdResponseSchema>;
