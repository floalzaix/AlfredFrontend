import { Component, computed, effect, inject, input, signal } from "@angular/core";
import { LowerCasePipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { ConfirmationService, MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { DialogModule } from "primeng/dialog";
import { TagModule } from "primeng/tag";
import { ToastModule } from "primeng/toast";
import { Tooltip } from "primeng/tooltip";
import { forkJoin } from "rxjs";
import { ApiError } from "../../../core/models/error";
import { LogoutButtonComponent } from "../../../shared/components/logout-button/logout-button.component";
import { Device } from "../../devices/device.dto";
import { DevicesService } from "../../devices/devices.service";
import { HouseholdListItem } from "../../households/household.dto";
import { HouseholdsService } from "../../households/households.service";
import { SceneFormComponent } from "../scene-form.component/scene-form.component";
import { ScenePreviewComponent } from "../scene-preview.component/scene-preview.component";
import {
  Scene,
  SceneApplyResult,
  SCENE_DIRECTION_LABELS,
  SCENE_EFFECT_LABELS,
  SCENE_LAYOUT_LABELS,
} from "../scene.dto";
import { ScenesService } from "../scenes.service";

/**
 * Scenes of a household (ROU-10): several lights in a strip (1D) or
 * a grid (2D) that change together.
 *
 * Everyone sees the scenes with their preview and can apply them (the
 * result shows each light); admins create, edit and delete them.
 */
@Component({
  imports: [
    ButtonModule,
    ConfirmDialogModule,
    DialogModule,
    LogoutButtonComponent,
    LowerCasePipe,
    RouterLink,
    SceneFormComponent,
    ScenePreviewComponent,
    TagModule,
    ToastModule,
    Tooltip,
  ],
  providers: [ConfirmationService],
  selector: "app-scene-list-component",
  styleUrl: "./scene-list.component.css",
  templateUrl: "./scene-list.component.html",
})
export class SceneListComponent {
  //
  //   Interfaces
  //

  private readonly scenesService = inject(ScenesService);
  private readonly householdsService = inject(HouseholdsService);
  private readonly devicesService = inject(DevicesService);
  private readonly toastService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  readonly householdId = input.required<string>();

  //
  //   State
  //

  readonly household = signal<HouseholdListItem | null>(null);
  readonly scenes = signal<Scene[]>([]);
  readonly lights = signal<Device[]>([]);
  readonly isLoading = signal(true);
  readonly busySceneId = signal<string | null>(null);
  readonly isAdmin = computed(() => this.household()?.role === "Admin");

  readonly isFormVisible = signal(false);
  readonly editedScene = signal<Scene | null>(null);
  readonly lastResult = signal<{ scene: Scene; result: SceneApplyResult } | null>(null);
  readonly isResultVisible = signal(false);

  readonly layoutLabels = SCENE_LAYOUT_LABELS;
  readonly effectLabels = SCENE_EFFECT_LABELS;
  readonly directionLabels = SCENE_DIRECTION_LABELS;

  //
  //   Constructors
  //

  constructor() {
    effect(() => this.load(this.householdId()));
  }

  //
  //   Methods
  //

  public load(householdId: string = this.householdId()): void {
    this.isLoading.set(true);
    forkJoin({
      household: this.householdsService.getHousehold(householdId),
      scenes: this.scenesService.getScenes(householdId),
      devices: this.devicesService.getDevices(householdId),
    }).subscribe({
      next: ({ household, scenes, devices }) => {
        this.household.set(household);
        this.scenes.set(scenes);
        this.lights.set(devices.filter((device) => device.model.type === "Light"));
        this.isLoading.set(false);
      },
      error: (error: ApiError) => {
        this.isLoading.set(false);
        this.showError(error);
      },
    });
  }

  public openCreate(): void {
    this.editedScene.set(null);
    this.isFormVisible.set(true);
  }

  public openEdit(scene: Scene): void {
    this.editedScene.set(scene);
    this.isFormVisible.set(true);
  }

  public onSaved(saved: Scene): void {
    this.scenes.update((scenes) =>
      scenes.some((scene) => scene.id === saved.id)
        ? scenes.map((scene) => (scene.id === saved.id ? saved : scene))
        : [...scenes, saved].sort((a, b) => a.name.localeCompare(b.name)),
    );
  }

  // Every light changes at once; show what happened to each one.
  public apply(scene: Scene): void {
    this.busySceneId.set(scene.id);
    this.scenesService.apply(this.householdId(), scene.id).subscribe({
      next: (result) => {
        this.busySceneId.set(null);
        const failed = result.results.filter((item) => !item.success).length;
        if (failed === 0) {
          this.toastService.add({
            severity: "success",
            summary: "Scène appliquée",
            detail: `Les ${result.results.length} lumières de « ${scene.name} » ont changé ensemble.`,
            life: 5000,
          });
        } else {
          this.lastResult.set({ scene, result });
          this.isResultVisible.set(true);
        }
      },
      error: (error: ApiError) => {
        this.busySceneId.set(null);
        this.showError(error);
      },
    });
  }

  public confirmDelete(scene: Scene): void {
    this.confirmationService.confirm({
      header: "Supprimer la scène",
      message: `Voulez-vous vraiment supprimer « ${scene.name} » ? Les lumières ne changent pas.`,
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Supprimer",
      rejectLabel: "Annuler",
      acceptButtonProps: { severity: "danger" },
      rejectButtonProps: { severity: "secondary", outlined: true },
      accept: () => this.delete(scene),
    });
  }

  public failedCount(result: SceneApplyResult): number {
    return result.results.filter((item) => !item.success).length;
  }

  private delete(scene: Scene): void {
    this.busySceneId.set(scene.id);
    this.scenesService.deleteScene(this.householdId(), scene.id).subscribe({
      next: () => {
        this.busySceneId.set(null);
        this.scenes.update((scenes) => scenes.filter((item) => item.id !== scene.id));
        this.toastService.add({
          severity: "success",
          summary: "Scène supprimée",
          detail: `« ${scene.name} » a été supprimée.`,
          life: 5000,
        });
      },
      error: (error: ApiError) => {
        this.busySceneId.set(null);
        this.showError(error);
      },
    });
  }

  private showError(error: ApiError): void {
    this.toastService.add({ severity: "error", summary: error.title, detail: error.detail, life: 10000 });
  }
}
