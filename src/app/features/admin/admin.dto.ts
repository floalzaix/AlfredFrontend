import { z } from 'zod';
import { DeviceSchema } from '../devices/device.dto';

//
//   SUP-02: households (read-only)
//

export const AdminHouseholdSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  createdAt: z.string(),
  memberCount: z.number().int(),
  adminUsernames: z.array(z.string()),
  deviceCount: z.number().int(),
});

export const AdminHouseholdListSchema = z.array(AdminHouseholdSchema);

export const AdminHouseholdDetailSchema = z.object({
  household: AdminHouseholdSchema,
  members: z.array(
    z.object({
      userId: z.string().uuid(),
      username: z.string(),
      email: z.string(),
      role: z.enum(['Admin', 'Member']),
    }),
  ),
  devices: z.array(DeviceSchema),
  onlineCount: z.number().int(),
  offlineCount: z.number().int(),
});

//
//   SUP-03: accounts
//

export const AdminUserSchema = z.object({
  id: z.string().uuid(),
  username: z.string(),
  email: z.string(),
  role: z.string(),
  isSuspended: z.boolean(),
  suspendedAt: z.string().nullable(),
  suspensionReason: z.string().nullable(),
  householdCount: z.number().int(),
});

export const AdminUserListSchema = z.array(AdminUserSchema);

//
//   SUP-04: supervision logs
//

export const LogTypeSchema = z.enum(['Security', 'Account', 'Device', 'Routine', 'System']);
export const LogLevelSchema = z.enum(['Info', 'Warning', 'Error']);

export const SupervisionLogSchema = z.object({
  id: z.string().uuid(),
  occurredAt: z.string(),
  type: LogTypeSchema,
  level: LogLevelSchema,
  message: z.string(),
  userId: z.string().uuid().nullable(),
  householdId: z.string().uuid().nullable(),
});

export const SupervisionLogListSchema = z.array(SupervisionLogSchema);

//
//   Types
//

export type AdminHousehold = z.infer<typeof AdminHouseholdSchema>;
export type AdminHouseholdDetail = z.infer<typeof AdminHouseholdDetailSchema>;
export type AdminUser = z.infer<typeof AdminUserSchema>;
export type LogType = z.infer<typeof LogTypeSchema>;
export type LogLevel = z.infer<typeof LogLevelSchema>;
export type SupervisionLog = z.infer<typeof SupervisionLogSchema>;

export interface LogFilter {
  from: Date | null;
  to: Date | null;
  type: LogType | null;
  level: LogLevel | null;
}

//
//   Display labels (French UI)
//

export const LOG_TYPE_LABELS: Record<LogType, string> = {
  Security: 'Sécurité',
  Account: 'Compte',
  Device: 'Appareil',
  Routine: 'Routine',
  System: 'Système',
};

export const LOG_LEVEL_LABELS: Record<LogLevel, string> = {
  Info: 'Info',
  Warning: 'Avertissement',
  Error: 'Erreur',
};
