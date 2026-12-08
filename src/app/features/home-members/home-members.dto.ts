import { z } from "zod";

export const HomeMembersSchema = z.array(
  z.object({
    // Présent après le merge backend membres/invitations.
    userId: z.string().uuid().optional(),
    username: z.string(),
    role: z.enum(["Admin", "Member"]),
  }),
);

export type HomeMember = z.infer<typeof HomeMembersSchema>[number];
