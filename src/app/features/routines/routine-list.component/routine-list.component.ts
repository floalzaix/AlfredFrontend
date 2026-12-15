import { Component, computed, effect, inject, input, signal } from "@angular/core";
import { DatePipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { ConfirmationService, MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { ConfirmDialogModule } from "primeng/confirmdialog";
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
import { RoutineFormComponent } from "../routine-form.component/routine-form.component";
import { RoutineHistoryComponent } from "../routine-history.component/routine-history.component";
import {
  describeAction,
  describeCondition,
  describeTrigger,
  Routine,
  RoutineRun,
  RUN_STATUS_LABELS,
} from "../routine.dto";
import { RoutinesService } from "../routines.service";

/**
 * Routines of a household, read as "Quand… si… alors…".
 *
 * - ROU-02: everyone sees the trigger, conditions, actions and last run.
 * - ROU-03: everyone can run a routine and sees the result per action.
 * - ROU-08: everyone can open the run history.
 * - ROU-01 / ROU-05 / ROU-06: admins create, edit, delete and
 *   enable / disable. A disabled routine stays runnable by hand.
 */
@Component({
  imports: [
    ButtonModule,
    ConfirmDialogModule,
    DatePipe,
    LogoutButtonComponent,
    RoutineFormComponent,
    RoutineHistoryComponent,
    RouterLink,
    TagModule,
    ToastModule,
    Tooltip,
  ],
  providers: [ConfirmationService],
  selector: "app-routine-list-component",
  styleUrl: "./routine-list.component.css",
  templateUrl: "./routine-list.component.html",
})
export class RoutineListComponent {
  //
  //   Interfaces
  //

  private readonly routinesService = inject(RoutinesService);
  private readonly householdsService = inject(HouseholdsService);
  private readonly devicesService = inject(DevicesService);
  private readonly toastService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  readonly householdId = input.required<string>();

  //
  //   State
  //

  readonly household = signal<HouseholdListItem | null>(null);
  readonly routines = signal<Routine[]>([]);
  readonly devices = signal<Device[]>([]);
  readonly isLoading = signal(true);
  readonly busyRoutineId = signal<string | null>(null);

  readonly isAdmin = computed(() => this.household()?.role === "Admin");

  // Editor and history dialogs.
  readonly isFormVisible = signal(false);
  readonly editedRoutine = signal<Routine | null>(null);
  readonly historyRoutine = signal<Routine | null>(null);
  readonly historyRun = signal<RoutineRun | null>(null);
  readonly isHistoryVisible = signal(false);

  readonly describeTrigger = describeTrigger;
  readonly describeCondition = describeCondition;
  readonly describeAction = describeAction;
  readonly statusLabels = RUN_STATUS_LABELS;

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
      routines: this.routinesService.getRoutines(householdId),
      devices: this.devicesService.getDevices(householdId),
    }).subscribe({
      next: ({ household, routines, devices }) => {
        this.household.set(household);
        this.routines.set(routines);
        this.devices.set(devices);
        this.isLoading.set(false);
      },
      error: (error: ApiError) => {
        this.isLoading.set(false);
        this.showError(error);
      },
    });
  }

  public openCreate(): void {
    this.editedRoutine.set(null);
    this.isFormVisible.set(true);
  }

  public openEdit(routine: Routine): void {
    this.editedRoutine.set(routine);
    this.isFormVisible.set(true);
  }

  public onSaved(saved: Routine): void {
    this.routines.update((routines) =>
      routines.some((routine) => routine.id === saved.id)
        ? routines.map((routine) => (routine.id === saved.id ? saved : routine))
        : [...routines, saved].sort((a, b) => a.name.localeCompare(b.name)),
    );
  }

  public openHistory(routine: Routine): void {
    this.historyRoutine.set(routine);
    this.historyRun.set(null);
    this.isHistoryVisible.set(true);
  }

  // ROU-03: run now and show the result per action.
  public run(routine: Routine): void {
    this.busyRoutineId.set(routine.id);
    this.routinesService.run(this.householdId(), routine.id).subscribe({
      next: (run) => {
        this.busyRoutineId.set(null);
        this.routines.update((routines) =>
          routines.map((item) => (item.id === routine.id ? { ...item, lastRun: run } : item)),
        );
        this.historyRoutine.set(routine);
        this.historyRun.set(run);
        this.isHistoryVisible.set(true);
      },
      error: (error: ApiError) => {
        this.busyRoutineId.set(null);
        this.showError(error);
      },
    });
  }

  // ROU-06
  public setEnabled(routine: Routine, isEnabled: boolean): void {
    this.busyRoutineId.set(routine.id);
    this.routinesService.setEnabled(this.householdId(), routine.id, isEnabled).subscribe({
      next: (updated) => {
        this.busyRoutineId.set(null);
        this.onSaved(updated);
        this.toastService.add({
          severity: "success",
          summary: isEnabled ? "Routine activée" : "Routine désactivée",
          detail: isEnabled
            ? `« ${updated.name} » s'exécutera de nouveau automatiquement.`
            : `« ${updated.name} » ne s'exécutera plus automatiquement ; elle reste lançable à la main.`,
          life: 5000,
        });
      },
      error: (error: ApiError) => {
        this.busyRoutineId.set(null);
        this.showError(error);
      },
    });
  }

  // ROU-05
  public confirmDelete(routine: Routine): void {
    this.confirmationService.confirm({
      header: "Supprimer la routine",
      message: `Voulez-vous vraiment supprimer « ${routine.name} » et son historique ?`,
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Supprimer",
      rejectLabel: "Annuler",
      acceptButtonProps: { severity: "danger" },
      rejectButtonProps: { severity: "secondary", outlined: true },
      accept: () => this.delete(routine),
    });
  }

  public statusSeverity(run: RoutineRun): "success" | "warn" | "danger" | "secondary" {
    return run.status === "Success"
      ? "success"
      : run.status === "PartialFailure"
        ? "warn"
        : run.status === "Failure"
          ? "danger"
          : "secondary";
  }

  private delete(routine: Routine): void {
    this.busyRoutineId.set(routine.id);
    this.routinesService.deleteRoutine(this.householdId(), routine.id).subscribe({
      next: () => {
        this.busyRoutineId.set(null);
        this.routines.update((routines) => routines.filter((item) => item.id !== routine.id));
        this.toastService.add({
          severity: "success",
          summary: "Routine supprimée",
          detail: `« ${routine.name} » a été supprimée.`,
          life: 5000,
        });
      },
      error: (error: ApiError) => {
        this.busyRoutineId.set(null);
        this.showError(error);
      },
    });
  }

  private showError(error: ApiError): void {
    this.toastService.add({ severity: "error", summary: error.title, detail: error.detail, life: 10000 });
  }
}
