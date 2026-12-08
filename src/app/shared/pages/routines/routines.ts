import { Component, input } from "@angular/core";
import { RoutineListComponent } from "../../../features/routines/routine-list.component/routine-list.component";

/**
 * Route /households/:householdId/routines (ROU stories) — param bound
 * through withComponentInputBinding().
 */
@Component({
  imports: [RoutineListComponent],
  selector: "app-routines-page",
  styleUrl: "./routines.css",
  templateUrl: "./routines.html",
})
export class RoutinesPage {
  readonly householdId = input.required<string>();
}
