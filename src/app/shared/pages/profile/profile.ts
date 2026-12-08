import { Component } from "@angular/core";
import { ProfileComponent } from "../../../features/account/profile.component/profile.component";

@Component({
  imports: [ProfileComponent],
  selector: "app-profile-page",
  styleUrl: "./profile.css",
  templateUrl: "./profile.html",
})
export class ProfilePage {}
