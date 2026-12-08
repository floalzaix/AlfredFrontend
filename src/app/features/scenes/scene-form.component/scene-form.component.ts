import { Component, computed, effect, inject, input, model, output, signal, untracked } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { ColorPickerModule } from "primeng/colorpicker";
import { DialogModule } from "primeng/dialog";
import { InputNumberModule } from "primeng/inputnumber";
import { InputTextModule } from "primeng/inputtext";
import { SelectModule } from "primeng/select";
import { SelectButtonModule } from "primeng/selectbutton";
import { SliderModule } from "primeng/slider";
import { debounceTime, merge, Subject, switchMap, of, catchError } from "rxjs";
import { ApiError } from "../../../core/models/error";
import { Device } from "../../devices/device.dto";
import { ScenePreviewComponent } from "../scene-preview.component/scene-preview.component";
import {
  SaveScene,
  Scene,
  SceneCell,
  SceneDirection,
  SceneEffect,
  SceneLayout,
  SCENE_DIRECTION_LABELS,
  SCENE_EFFECT_LABELS,
  SCENE_LAYOUT_LABELS,
} from "../scene.dto";
import { ScenesService } from "../scenes.service";

interface Option<T> {
  label: string;
  value: T;
}

/**
 * Create or edit a scene (ROU-10): pick the lights in order, choose a
 * strip (1D) or a grid (2D), an effect and colors. The preview is
 * computed by the API (POST .../preview) a moment after each change,
 * so it shows exactly what the lights will receive.
 */
@Component({
  imports: [
    ButtonModule,
    ColorPickerModule,
    DialogModule,
    InputNumberModule,
    InputTextModule,
    ReactiveFormsModule,
    ScenePreviewComponent,
    SelectButtonModule,
    SelectModule,
    SliderModule,
  ],
  selector: "app-scene-form-component",
  styleUrl: "./scene-form.component.css",
  templateUrl: "./scene-form.component.html",
})
export class SceneFormComponent {
  //
  //   Interfaces
  //

  private readonly scenesService = inject(ScenesService);
  private readonly toastService = inject(MessageService);

  readonly householdId = input.required<string>();
  readonly lights = input<Device[]>([]);
  readonly scene = input<Scene | null>(null);
  readonly visible = model(false);
  readonly saved = output<Scene>();

  //
  //   State
  //

  readonly isSaving = signal(false);
  readonly isEditMode = computed(() => this.scene() !== null);
  readonly selectedIds = signal<string[]>([]);
  readonly previewCells = signal<SceneCell[]>([]);

  readonly selectedLights = computed(() =>
    this.selectedIds()
      .map((id) => this.lights().find((light) => light.id === id))
      .filter((light): light is Device => light !== undefined),
  );
  readonly availableLights = computed(() =>
    this.lights()
      .filter((light) => !this.selectedIds().includes(light.id))
      .map((light) => ({ label: light.name, value: light.id })),
  );

  readonly layoutOptions: Option<SceneLayout>[] = (["Line", "Grid"] as const).map((value) => ({
    label: SCENE_LAYOUT_LABELS[value],
    value,
  }));
  readonly directionOptions: Option<SceneDirection>[] = (["Horizontal", "Vertical", "Diagonal"] as const).map(
    (value) => ({ label: SCENE_DIRECTION_LABELS[value], value }),
  );

  //
  //   Forms
  //

  readonly form = new FormGroup({
    name: new FormControl("", {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/.*\S.*/), Validators.maxLength(100)],
    }),
    layout: new FormControl<SceneLayout>("Line", { nonNullable: true }),
    columns: new FormControl(2, { nonNullable: true, validators: [Validators.min(1), Validators.max(16)] }),
    effect: new FormControl<SceneEffect>("Gradient", { nonNullable: true }),
    direction: new FormControl<SceneDirection>("Horizontal", { nonNullable: true }),
    primaryColor: new FormControl("#FF7A00", { nonNullable: true }),
    secondaryColor: new FormControl("#7A00FF", { nonNullable: true }),
    brightness: new FormControl(80, { nonNullable: true }),
  });

  readonly lightToAdd = new FormControl<string | null>(null);

  private readonly previewRequests = new Subject<void>();

  //
  //   Constructors
  //

  constructor() {
    effect(() => {
      if (this.visible()) {
        untracked(() => this.prepare());
      }
    });

    // Radial needs a grid: offer it only there.
    this.form.controls.layout.valueChanges.pipe(takeUntilDestroyed()).subscribe((layout) => {
      if (layout === "Line" && this.form.controls.effect.value === "Radial") {
        this.form.controls.effect.setValue("Gradient");
      }
    });

    // Live preview from the API, the latest request wins.
    merge(this.form.valueChanges, this.previewRequests)
      .pipe(
        debounceTime(300),
        switchMap(() => {
          const scene = this.toSaveScene();
          return scene
            ? this.scenesService.preview(this.householdId(), scene).pipe(catchError(() => of(null)))
            : of(null);
        }),
        takeUntilDestroyed(),
      )
      .subscribe((preview) => this.previewCells.set(preview?.cells ?? []));
  }

  //
  //   Methods
  //

  public effectOptions(): Option<SceneEffect>[] {
    const effects: SceneEffect[] =
      this.form.controls.layout.value === "Grid"
        ? ["Solid", "Gradient", "Alternate", "Radial"]
        : ["Solid", "Gradient", "Alternate"];
    return effects.map((value) => ({ label: SCENE_EFFECT_LABELS[value], value }));
  }

  public addLight(): void {
    const id = this.lightToAdd.value;
    if (!id) {
      return;
    }
    this.selectedIds.update((ids) => [...ids, id]);
    this.lightToAdd.reset(null);
    this.previewRequests.next();
  }

  public addAllLights(): void {
    this.selectedIds.update((ids) => [...ids, ...this.availableLights().map((option) => option.value)]);
    this.previewRequests.next();
  }

  public moveLight(index: number, offset: -1 | 1): void {
    const target = index + offset;
    if (target < 0 || target >= this.selectedIds().length) {
      return;
    }
    this.selectedIds.update((ids) => {
      const next = [...ids];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    this.previewRequests.next();
  }

  public removeLight(index: number): void {
    this.selectedIds.update((ids) => ids.filter((_, i) => i !== index));
    this.previewRequests.next();
  }

  public save(): void {
    if (this.isSaving()) {
      return;
    }

    const scene = this.toSaveScene();
    if (!scene) {
      this.form.markAllAsTouched();
      this.showError(
        new ApiError("Scène incomplète", "Donnez un nom à la scène et choisissez au moins 2 lumières."),
      );
      return;
    }

    const editMode = this.isEditMode();
    this.isSaving.set(true);
    this.scenesService.saveScene(this.householdId(), this.scene()?.id ?? null, scene).subscribe({
      next: (savedScene) => {
        this.isSaving.set(false);
        this.visible.set(false);
        this.saved.emit(savedScene);
        this.toastService.add({
          severity: "success",
          summary: editMode ? "Scène modifiée" : "Scène créée",
          detail: `« ${savedScene.name} » a été enregistrée.`,
          life: 5000,
        });
      },
      error: (error: ApiError) => {
        this.isSaving.set(false);
        this.showError(error);
      },
    });
  }

  //
  //   Helpers
  //

  // Null while the scene cannot be saved yet (no name, < 2 lights).
  private toSaveScene(): SaveScene | null {
    const value = this.form.getRawValue();
    const ids = this.selectedIds();
    if (this.form.invalid || ids.length < 2) {
      return null;
    }

    return {
      name: value.name.trim(),
      layout: value.layout,
      columns: value.layout === "Grid" ? Math.min(value.columns, ids.length) : ids.length,
      effect: value.effect,
      direction: value.direction,
      primaryColor: NormalizeColor(value.primaryColor),
      secondaryColor: NormalizeColor(value.secondaryColor),
      brightness: Math.round(value.brightness),
      deviceIds: ids,
    };
  }

  private prepare(): void {
    const scene = this.scene();
    this.selectedIds.set(scene?.cells.map((cell) => cell.deviceId) ?? []);
    this.previewCells.set(scene?.cells ?? []);
    this.lightToAdd.reset(null);
    this.form.reset({
      name: scene?.name ?? "",
      layout: scene?.layout ?? "Line",
      columns: scene?.layout === "Grid" ? scene.columns : 2,
      effect: scene?.effect ?? "Gradient",
      direction: scene?.direction ?? "Horizontal",
      primaryColor: scene?.primaryColor ?? "#FF7A00",
      secondaryColor: scene?.secondaryColor ?? "#7A00FF",
      brightness: scene?.brightness ?? 80,
    });
  }

  private showError(error: ApiError): void {
    this.toastService.add({ severity: "error", summary: error.title, detail: error.detail, life: 10000 });
  }
}

// The color picker may answer without "#" or in lower case.
function NormalizeColor(color: string): string {
  const hex = color.startsWith("#") ? color.slice(1) : color;
  return `#${hex.toUpperCase()}`;
}
