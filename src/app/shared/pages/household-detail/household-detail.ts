import { Component, input } from "@angular/core";
import { HouseholdDetailComponent } from "../../../features/households/household-detail.component/household-detail.component";

/**
 * Route /households/:householdId — bound through
 * withComponentInputBinding() (see app.config.ts).
 */
@Component({
  imports: [HouseholdDetailComponent],
  selector: "app-household-detail-page",
  styleUrl: "./household-detail.css",
  templateUrl: "./household-detail.html",
})
export class HouseholdDetailPage {
  readonly householdId = input.required<string>();
}
