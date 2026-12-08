import { z } from "zod";

//
//   Enums (sent as strings by the API)
//

export const SceneLayoutSchema = z.enum(["Line", "Grid"]);
export const SceneEffectSchema = z.enum(["Solid", "Gradient", "Alternate", "Radial"]);
export const SceneDirectionSchema = z.enum(["Horizontal", "Vertical", "Diagonal"]);

const ColorSchema = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

//
//   Requests (ROU-10): lights in order, row by row for a grid
//

export const SaveSceneSchema = z.object({
  name: z.string().trim().min(1).max(100),
  layout: SceneLayoutSchema,
  columns: z.number().int().min(1).max(16),
  effect: SceneEffectSchema,
  direction: SceneDirectionSchema,
  primaryColor: ColorSchema,
  secondaryColor: ColorSchema,
  brightness: z.number().int().min(0).max(100),
  deviceIds: z.array(z.string().uuid()).min(2).max(64),
});

//
//   Responses
//

export const SceneCellSchema = z.object({
  deviceId: z.string().uuid(),
  deviceName: z.string(),
  position: z.number().int(),
  row: z.number().int(),
  column: z.number().int(),
  color: z.string(),
  power: z.boolean().nullable(),
  brightness: z.number().nullable(),
});

export const SceneSchema = z.object({
  id: z.string().uuid(),
  householdId: z.string().uuid(),
  name: z.string(),
  layout: SceneLayoutSchema,
  columns: z.number().int(),
  effect: SceneEffectSchema,
  direction: SceneDirectionSchema,
  primaryColor: z.string(),
  secondaryColor: z.string(),
  brightness: z.number().int(),
  cells: z.array(SceneCellSchema),
  createdAt: z.string(),
});

export const SceneListSchema = z.array(SceneSchema);

export const SceneApplyResultSchema = z.object({
  sceneId: z.string().uuid(),
  appliedAt: z.string(),
  results: z.array(
    z.object({
      deviceId: z.string().uuid(),
      deviceName: z.string(),
      position: z.number().int(),
      success: z.boolean(),
      message: z.string(),
    }),
  ),
});

//
//   Types
//

export type SceneLayout = z.infer<typeof SceneLayoutSchema>;
export type SceneEffect = z.infer<typeof SceneEffectSchema>;
export type SceneDirection = z.infer<typeof SceneDirectionSchema>;
export type SaveScene = z.infer<typeof SaveSceneSchema>;
export type SceneCell = z.infer<typeof SceneCellSchema>;
export type Scene = z.infer<typeof SceneSchema>;
export type SceneApplyResult = z.infer<typeof SceneApplyResultSchema>;

//
//   Display labels (French UI)
//

export const SCENE_LAYOUT_LABELS: Record<SceneLayout, string> = {
  Line: "Bande (1D)",
  Grid: "Grille (2D)",
};

export const SCENE_EFFECT_LABELS: Record<SceneEffect, string> = {
  Solid: "Couleur unie",
  Gradient: "Dégradé",
  Alternate: "Alterné / damier",
  Radial: "Radial (centre → bords)",
};

export const SCENE_DIRECTION_LABELS: Record<SceneDirection, string> = {
  Horizontal: "Horizontal",
  Vertical: "Vertical",
  Diagonal: "Diagonal",
};
