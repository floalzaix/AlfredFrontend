import { z } from 'zod';

// /auth/me renvoie l'identité publique de l'utilisateur.
// Ne jamais attendre ni stocker le mot de passe dans le modèle frontend.
export const UserSchema = z.object({
  id: z.string(),
  username: z.string(),
  email: z.string().email(),
});

export type User = z.infer<typeof UserSchema>;
