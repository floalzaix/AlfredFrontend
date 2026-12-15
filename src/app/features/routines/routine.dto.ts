import { z } from "zod";

//
//   Enums (sent as strings by the API)
//

export const TriggerTypeSchema = z.enum(["Manual", "Schedule", "SensorThreshold"]);
export const ConditionTypeSchema = z.enum(["DeviceValue", "TimeWindow"]);
export const OperatorSchema = z.enum(["Above", "Below", "Equals"]);
export const RunOriginSchema = z.enum(["Manual", "Schedule", "Threshold"]);
export const RunStatusSchema = z.enum(["Success", "PartialFailure", "Failure", "ConditionsNotMet"]);
export const DaySchema = z.enum([
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
]);

const TimeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

//
//   Requests (ROU-01 / ROU-05): "When… if… then…"
//

export const SaveRoutineSchema = z.object({
  name: z.string().trim().min(1).max(100),
  isEnabled: z.boolean(),
  trigger: z.object({
    type: TriggerTypeSchema,
    time: TimeSchema.nullable(),
    days: z.array(DaySchema),
    deviceId: z.string().uuid().nullable(),
    readingKey: z.string().max(32).nullable(),
    operator: OperatorSchema.nullable(),
    value: z.number().nullable(),
  }),
  conditions: z.array(
    z.object({
      type: ConditionTypeSchema,
      deviceId: z.string().uuid().nullable(),
      readingKey: z.string().max(32).nullable(),
      operator: OperatorSchema.nullable(),
      value: z.string().max(64).nullable(),
      from: TimeSchema.nullable(),
      to: TimeSchema.nullable(),
    }),
  ),
  actions: z
    .array(
      z.object({
        deviceId: z.string().uuid(),
        power: z.boolean().nullable(),
        brightness: z.number().int().min(0).max(100).nullable(),
        color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).nullable(),
        position: z.number().int().min(0).max(100).nullable(),
        // EVO-03: start a program / pause / resume / stop, fridge target.
        cycle: z.enum(["Start", "Pause", "Resume", "Stop"]).nullable(),
        program: z.string().max(64).nullable(),
        target: z.number().min(1).max(8).nullable(),
      }),
    )
    .min(1),
});

//
//   Responses
//

export const RoutineRunSchema = z.object({
  id: z.string().uuid(),
  startedAt: z.string(),
  origin: RunOriginSchema,
  status: RunStatusSchema,
  message: z.string().nullable(),
  results: z.array(z.object({ deviceName: z.string(), success: z.boolean(), message: z.string() })),
});

export const RoutineSchema = z.object({
  id: z.string().uuid(),
  householdId: z.string().uuid(),
  name: z.string(),
  isEnabled: z.boolean(),
  trigger: z.object({
    type: TriggerTypeSchema,
    time: z.string().nullable(),
    days: z.array(DaySchema),
    deviceId: z.string().uuid().nullable(),
    deviceName: z.string().nullable(),
    readingKey: z.string().nullable(),
    operator: OperatorSchema.nullable(),
    value: z.number().nullable(),
  }),
  conditions: z.array(
    z.object({
      type: ConditionTypeSchema,
      deviceId: z.string().uuid().nullable(),
      deviceName: z.string().nullable(),
      readingKey: z.string().nullable(),
      operator: OperatorSchema.nullable(),
      value: z.string().nullable(),
      from: z.string().nullable(),
      to: z.string().nullable(),
    }),
  ),
  actions: z.array(
    z.object({
      deviceId: z.string().uuid(),
      deviceName: z.string().nullable(),
      power: z.boolean().nullable(),
      brightness: z.number().nullable(),
      color: z.string().nullable(),
      position: z.number().nullable(),
      cycle: z.enum(["Start", "Pause", "Resume", "Stop"]).nullable().default(null),
      program: z.string().nullable().default(null),
      target: z.number().nullable().default(null),
    }),
  ),
  actionCount: z.number().int(),
  lastRun: RoutineRunSchema.nullable(),
  createdAt: z.string(),
});

export const RoutineListSchema = z.array(RoutineSchema);
export const RoutineRunListSchema = z.array(RoutineRunSchema);

//
//   Types
//

export type TriggerType = z.infer<typeof TriggerTypeSchema>;
export type Operator = z.infer<typeof OperatorSchema>;
export type Day = z.infer<typeof DaySchema>;
export type RunStatus = z.infer<typeof RunStatusSchema>;
export type RunOrigin = z.infer<typeof RunOriginSchema>;
export type SaveRoutine = z.infer<typeof SaveRoutineSchema>;
export type Routine = z.infer<typeof RoutineSchema>;
export type RoutineAction = Routine["actions"][number];
export type RoutineCondition = Routine["conditions"][number];
export type RoutineRun = z.infer<typeof RoutineRunSchema>;

//
//   Display labels (French UI)
//

export const DAY_LABELS: Record<Day, string> = {
  Monday: "Lun",
  Tuesday: "Mar",
  Wednesday: "Mer",
  Thursday: "Jeu",
  Friday: "Ven",
  Saturday: "Sam",
  Sunday: "Dim",
};

export const OPERATOR_LABELS: Record<Operator, string> = {
  Above: "au-dessus de",
  Below: "en dessous de",
  Equals: "égal à",
};

export const RUN_STATUS_LABELS: Record<RunStatus, string> = {
  Success: "Réussie",
  PartialFailure: "Échecs partiels",
  Failure: "Échec",
  ConditionsNotMet: "Conditions non remplies",
};

export const RUN_ORIGIN_LABELS: Record<RunOrigin, string> = {
  Manual: "Manuelle",
  Schedule: "Horaire",
  Threshold: "Seuil de capteur",
};

// "allumer, luminosité 40 %" for an action.
export function describeAction(
  action: Pick<RoutineAction, "power" | "brightness" | "color" | "position" | "cycle" | "program" | "target">,
): string {
  const parts: string[] = [];
  if (action.power !== null) parts.push(action.power ? "allumer" : "éteindre");
  if (action.brightness !== null) parts.push(`luminosité ${action.brightness} %`);
  if (action.color !== null) parts.push(`couleur ${action.color}`);
  if (action.position !== null) parts.push(`ouverture ${action.position} %`);
  // EVO-03
  if (action.cycle === "Start" && action.program) {
    parts.push(`lancer le programme « ${action.program} »`);
  }
  if (action.cycle === "Pause") parts.push("mettre le cycle en pause");
  if (action.cycle === "Resume") parts.push("reprendre le cycle");
  if (action.cycle === "Stop") parts.push("arrêter le cycle");
  if (action.target !== null) parts.push(`consigne ${String(action.target).replace(".", ",")} °C`);
  return parts.join(", ");
}

// "Chaque jour à 07:30", "Quand Capteur temperature au-dessus de 26"…
export function describeTrigger(trigger: Routine["trigger"]): string {
  switch (trigger.type) {
    case "Manual":
      return "Lancement manuel";
    case "Schedule": {
      const days =
        trigger.days.length === 0 || trigger.days.length === 7
          ? "Chaque jour"
          : trigger.days.map((day) => DAY_LABELS[day]).join(", ");
      return `${days} à ${trigger.time}`;
    }
    case "SensorThreshold":
      return `Quand ${trigger.deviceName ?? "un capteur supprimé"} : ${trigger.readingKey} ${
        trigger.operator ? OPERATOR_LABELS[trigger.operator] : ""
      } ${String(trigger.value ?? "").replace(".", ",")}`;
  }
}

export function describeCondition(condition: RoutineCondition): string {
  if (condition.type === "TimeWindow") {
    return `entre ${condition.from} et ${condition.to}`;
  }
  return `${condition.deviceName ?? "appareil supprimé"} : ${condition.readingKey} ${
    condition.operator ? OPERATOR_LABELS[condition.operator] : ""
  } ${condition.value}`;
}
