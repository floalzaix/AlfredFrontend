import { z } from "zod";

export const HomesSchema = z.array(
  z.object({
    id: z.uuid(),
    name: z.string(),
  }),
);

export const HomeMembersSchema = z.array(
  z.object({
    username: z.string(),
    role: z.enum(["Admin", "Member"]),
  }),
);

export type HomeMember = z.infer<typeof HomeMembersSchema>[number];
