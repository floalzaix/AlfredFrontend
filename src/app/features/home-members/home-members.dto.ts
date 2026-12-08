import { z } from "zod";

export const HomesSchema = z.array(
  z.object({
    id: z.string().uuid(),
    name: z.string(),
    role: z.enum(["Admin", "Member"]),
  }),
);

export const HomeMembersSchema = z.array(
  z.object({
    // Présent après le merge backend membres/invitations.
    userId: z.string().uuid().optional(),
    username: z.string(),
    role: z.enum(["Admin", "Member"]),
  }),
);

export type Home = z.infer<typeof HomesSchema>[number];
export type HomeMember = z.infer<typeof HomeMembersSchema>[number];
