import { Component } from "@angular/core";
import { HomeMembersComponent } from "../../../features/home-members/home-members.component";

@Component({
  imports: [HomeMembersComponent],
  selector: "app-home-members-page",
  template: `
    <main class="app-page">
      <app-home-members-component />
    </main>
  `,
  styles: `
    main {
      display: grid;
      align-content: start;
      justify-items: center;
      padding: clamp(1rem, 5vw, 4rem);
    }
  `,
})
export class HomeMembersPage {}
