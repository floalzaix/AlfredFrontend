import { Component } from "@angular/core";
import { HouseholdListComponent } from "../../../features/households/household-list.component/household-list.component";

@Component({
  imports: [HouseholdListComponent],
  selector: "app-households-page",
  styleUrl: "./households.css",
  templateUrl: "./households.html",
})
export class HouseholdsPage {}
