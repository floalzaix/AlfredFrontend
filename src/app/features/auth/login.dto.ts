import { z } from 'zod';

export const LoginDtoSchema = z.object({
    access_token: z.string(),
    token_type: z.string(),
});

export type LoginDto = z.infer<typeof LoginDtoSchema>;