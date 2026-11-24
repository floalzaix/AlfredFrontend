import { Component } from "@angular/core";
import { CreateHouseholdComponent } from "../../../features/households/create-household.component/create-household.component";

@Component({
  imports: [CreateHouseholdComponent],
  selector: "app-households-page",
  styleUrl: "./households.css",
  templateUrl: "./households.html",
})
export class HouseholdsPage {}
