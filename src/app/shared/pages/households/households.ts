import { Component } from "@angular/core";
import { HouseholdListComponent } from "../../../features/households/household-list.component/household-list.component";
import { HouseholdInvitationsComponent } from "../../../features/households/invitations.component/invitations.component";

@Component({
  imports: [HouseholdListComponent, HouseholdInvitationsComponent],
  selector: "app-households-page",
  styleUrl: "./households.css",
  templateUrl: "./households.html",
})
export class HouseholdsPage {}
