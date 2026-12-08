import { z } from 'zod';

//
//   Enums (sent as strings by the API)
//

export const DeviceTypeSchema = z.enum(['Light', 'Shutter', 'Sensor', 'Plug', 'Thermostat']);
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
};

export const DEVICE_TYPE_ICONS: Record<DeviceType, string> = {
  Light: 'pi pi-lightbulb',
  Shutter: 'pi pi-align-justify',
  Sensor: 'pi pi-gauge',
  Plug: 'pi pi-bolt',
  Thermostat: 'pi pi-sun',
};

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
