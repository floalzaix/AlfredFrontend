import { z } from "zod";

const LoginDtoSchemaRaw = z
  .object({
    access_token: z.string().optional(),
    accessToken: z.string().optional(),
    token_type: z.string().optional(),
    tokenType: z.string().optional(),
  })
  .refine((value) => Boolean(value.access_token ?? value.accessToken), {
    message: "La réponse de connexion ne contient pas de token.",
  });

export const LoginDtoSchema = LoginDtoSchemaRaw.transform((value) => ({
  access_token: value.access_token ?? value.accessToken!,
  token_type: value.token_type ?? value.tokenType ?? "Bearer",
}));

export type LoginDto = z.infer<typeof LoginDtoSchema>;
