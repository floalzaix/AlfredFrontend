import { Component } from "@angular/core";
import { HouseholdListComponent } from "../../../features/households/household-list.component/household-list.component";
import { HouseholdInvitationsComponent } from "../../../features/households/invitations.component/invitations.component";
import { HomeMembersComponent } from "../../../features/home-members/home-members.component";

@Component({
  imports: [HouseholdListComponent, HouseholdInvitationsComponent, HomeMembersComponent],
  selector: "app-households-page",
  styleUrl: "./households.css",
  templateUrl: "./households.html",
})
export class HouseholdsPage {}
