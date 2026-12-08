import { Component, effect, inject, input, model, signal, untracked } from "@angular/core";
import { DatePipe } from "@angular/common";
import { MessageService } from "primeng/api";
import { DialogModule } from "primeng/dialog";
import { TagModule } from "primeng/tag";
import { ApiError } from "../../../core/models/error";
import { Routine, RoutineRun, RUN_ORIGIN_LABELS, RUN_STATUS_LABELS, RunStatus } from "../routine.dto";
import { RoutinesService } from "../routines.service";

/**
 * ROU-08 (and ROU-03 result): runs of a routine with their date,
 * origin (manual / automatic) and result per action.
 *
 * Pass `run` to show a single fresh result (right after "Lancer"),
 * otherwise the history is loaded when the dialog opens.
 */
@Component({
  imports: [DatePipe, DialogModule, TagModule],
  selector: "app-routine-history-component",
  styleUrl: "./routine-history.component.css",
  templateUrl: "./routine-history.component.html",
})
export class RoutineHistoryComponent {
  //
  //   Interfaces
  //

  private readonly routinesService = inject(RoutinesService);
  private readonly toastService = inject(MessageService);

  readonly routine = input.required<Routine>();
  readonly run = input<RoutineRun | null>(null);
  readonly visible = model(false);

  //
  //   State
  //

  readonly runs = signal<RoutineRun[]>([]);
  readonly isLoading = signal(false);

  readonly statusLabels = RUN_STATUS_LABELS;
  readonly originLabels = RUN_ORIGIN_LABELS;

  //
  //   Constructors
  //

  constructor() {
    effect(() => {
      if (!this.visible()) {
        return;
      }
      const single = this.run();
      untracked(() => (single ? this.runs.set([single]) : this.load()));
    });
  }

  //
  //   Methods
  //

  public severity(status: RunStatus): "success" | "warn" | "danger" | "secondary" {
    return status === "Success"
      ? "success"
      : status === "PartialFailure"
        ? "warn"
        : status === "Failure"
          ? "danger"
          : "secondary";
  }

  private load(): void {
    this.isLoading.set(true);
    this.routinesService.getRuns(this.routine().householdId, this.routine().id).subscribe({
      next: (runs) => {
        this.runs.set(runs);
        this.isLoading.set(false);
      },
      error: (error: ApiError) => {
        this.isLoading.set(false);
        this.toastService.add({ severity: "error", summary: error.title, detail: error.detail, life: 10000 });
      },
    });
  }
}
