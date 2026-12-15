import { z } from 'zod';

//
//   Enums (sent as strings by the API)
//

export const DeviceTypeSchema = z.enum([
  'Light',
  'Shutter',
  'Sensor',
  'Plug',
  'Thermostat',
  // EVO-03: household appliances.
  'Fridge',
  'WashingMachine',
  'Dishwasher',
]);

// EVO-03: what can be done with a washing machine / dishwasher cycle.
export const CycleActionSchema = z.enum(['Start', 'Pause', 'Resume', 'Stop']);
export const DeviceProtocolSchema = z.enum(['Zigbee', 'ZWave', 'Wifi', 'Mqtt', 'Matter']);
export const DeviceStatusSchema = z.enum(['Online', 'Offline']);

//
//   Requests
//

// APP-02: POST /households/{id}/devices
export const ConnectDeviceRequestSchema = z.object({
  compatibleDeviceId: z.string().uuid(),
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).nullable(),
  roomId: z.string().uuid().nullable(),
});

// APP-05: PUT /households/{id}/devices/{deviceId} (null roomId = no room)
export const UpdateDeviceRequestSchema = ConnectDeviceRequestSchema.omit({
  compatibleDeviceId: true,
});

// CTL-01 to CTL-03: POST /households/{id}/devices/{deviceId}/commands
// (only the values to change; same bounds as the API).
export const DeviceCommandSchema = z
  .object({
    power: z.boolean().optional(),
    brightness: z.number().int().min(0).max(100).optional(),
    color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
    position: z.number().int().min(0).max(100).optional(),
    // EVO-03: cycle (program required to start) and fridge target (°C).
    cycle: CycleActionSchema.optional(),
    program: z.string().max(64).optional(),
    target: z.number().min(1).max(8).optional(),
  })
  .refine((command) => Object.keys(command).length > 0);

//
//   Responses
//

// APP-01: GET /devices/catalog
export const CompatibleDeviceSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  manufacturer: z.string(),
  type: DeviceTypeSchema,
  protocol: DeviceProtocolSchema,
  supportsColor: z.boolean(),
  // EVO-03: programs of a washing machine / dishwasher (empty otherwise).
  programs: z.array(z.object({ name: z.string(), minutes: z.number().int() })).default([]),
});

export const CompatibleDeviceListSchema = z.array(CompatibleDeviceSchema);

export const DeviceReadingSchema = z.object({
  key: z.string(),
  value: z.string(),
  unit: z.string().nullable(),
  measuredAt: z.string().datetime({ offset: true }).nullish().default(null),
});

export const SensorHistorySchema = z.object({
  period: z.enum(["24h", "7d"]),
  from: z.string().datetime({ offset: true }),
  to: z.string().datetime({ offset: true }),
  readings: z.array(DeviceReadingSchema.extend({ measuredAt: z.string().datetime({ offset: true }) })),
});

export type SensorHistory = z.infer<typeof SensorHistorySchema>;
export type SensorPeriod = SensorHistory["period"];

// APP-03: GET /households/{id}/devices
export const DeviceSchema = z.object({
  id: z.string().uuid(),
  householdId: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  roomId: z.string().uuid().nullable(),
  roomName: z.string().nullable(),
  model: CompatibleDeviceSchema,
  status: DeviceStatusSchema,
  readings: z.array(DeviceReadingSchema),
});

export const DeviceListSchema = z.array(DeviceSchema);

//
//   Types
//

export type DeviceType = z.infer<typeof DeviceTypeSchema>;
export type CycleAction = z.infer<typeof CycleActionSchema>;
export type DeviceProtocol = z.infer<typeof DeviceProtocolSchema>;
export type ConnectDeviceRequest = z.infer<typeof ConnectDeviceRequestSchema>;
export type UpdateDeviceRequest = z.infer<typeof UpdateDeviceRequestSchema>;
export type DeviceCommand = z.infer<typeof DeviceCommandSchema>;
export type CompatibleDevice = z.infer<typeof CompatibleDeviceSchema>;
export type DeviceReading = z.infer<typeof DeviceReadingSchema>;
export type Device = z.infer<typeof DeviceSchema>;

//
//   Display labels (French UI)
//

export const DEVICE_TYPE_LABELS: Record<DeviceType, string> = {
  Light: 'Lumière',
  Shutter: 'Volet',
  Sensor: 'Capteur',
  Plug: 'Prise',
  Thermostat: 'Thermostat',
  Fridge: 'Réfrigérateur',
  WashingMachine: 'Lave-linge',
  Dishwasher: 'Lave-vaisselle',
};

export const DEVICE_TYPE_ICONS: Record<DeviceType, string> = {
  Light: 'pi pi-lightbulb',
  Shutter: 'pi pi-align-justify',
  Sensor: 'pi pi-gauge',
  Plug: 'pi pi-bolt',
  Thermostat: 'pi pi-sun',
  Fridge: 'pi pi-inbox',
  WashingMachine: 'pi pi-sync',
  Dishwasher: 'pi pi-th-large',
};

// EVO-03: cycle states reported by the appliances.
export const CYCLE_STATE_LABELS: Record<string, string> = {
  idle: "À l'arrêt",
  running: 'En cours',
  paused: 'En pause',
  finished: 'Terminé',
};

export const CYCLE_ACTION_LABELS: Record<z.infer<typeof CycleActionSchema>, string> = {
  Start: 'Démarrer',
  Pause: 'Mettre en pause',
  Resume: 'Reprendre',
  Stop: 'Arrêter',
};

export function hasCycle(type: DeviceType): boolean {
  return type === 'WashingMachine' || type === 'Dishwasher';
}

export const DEVICE_PROTOCOL_LABELS: Record<DeviceProtocol, string> = {
  Zigbee: 'Zigbee',
  ZWave: 'Z-Wave',
  Wifi: 'Wi-Fi',
  Mqtt: 'MQTT',
  Matter: 'Matter',
};

export const DEVICE_READING_LABELS: Record<string, string> = {
  power: "État",
  brightness: "Luminosité",
  position: "Ouverture",
  temperature: "Température",
  humidity: "Humidité",
  consumption: "Consommation",
  target: "Consigne",
  freezer: "Congélateur",
  cycle: "Cycle",
  program: "Programme",
  remaining: "Temps restant",
  progress: "Avancement",
  color: "Couleur",
  presence: "Présence",
  occupancy: "Présence",
  opening: "Ouverture",
  contact: "Contact",
};

//
//   Platform catalog (SUP-01)
//

export const SaveCatalogEntrySchema = z.object({
  name: z.string().trim().min(1).max(100),
  manufacturer: z.string().trim().min(1).max(100),
  type: DeviceTypeSchema,
  protocol: DeviceProtocolSchema,
  // CTL-02: color lights; the API ignores it for other types.
  supportsColor: z.boolean().optional(),
});
export const ManagedCatalogEntrySchema = CompatibleDeviceSchema.extend({ isActive: z.boolean() });
export const ManagedCatalogListSchema = z.array(ManagedCatalogEntrySchema);
export type SaveCatalogEntry = z.infer<typeof SaveCatalogEntrySchema>;
export type ManagedCatalogEntry = z.infer<typeof ManagedCatalogEntrySchema>;
