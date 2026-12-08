import { z } from "zod";

//
//   Rules (same as the backend DTOs)
//

export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 64;
export const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

//
//   Requests
//

// AUTH-05: PATCH /auth/me/username
export const UpdateUsernameRequestSchema = z.object({
  username: z.string().trim().min(USERNAME_MIN_LENGTH).max(USERNAME_MAX_LENGTH),
});

// AUTH-06: PUT /auth/me/password
export const ChangePasswordRequestSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().regex(PASSWORD_PATTERN),
});

// AUTH-07: DELETE /auth/me
export const DeleteAccountRequestSchema = z.object({
  password: z.string().min(1),
});

//
//   Types
//

export type UpdateUsernameRequest = z.infer<typeof UpdateUsernameRequestSchema>;
export type ChangePasswordRequest = z.infer<typeof ChangePasswordRequestSchema>;
export type DeleteAccountRequest = z.infer<typeof DeleteAccountRequestSchema>;
