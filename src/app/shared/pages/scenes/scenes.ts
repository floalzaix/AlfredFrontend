import { Component, input } from "@angular/core";
import { SceneListComponent } from "../../../features/scenes/scene-list.component/scene-list.component";

/**
 * Route /households/:householdId/scenes (ROU-10) — param bound
 * through withComponentInputBinding().
 */
@Component({
  imports: [SceneListComponent],
  selector: "app-scenes-page",
  styleUrl: "./scenes.css",
  templateUrl: "./scenes.html",
})
export class ScenesPage {
  readonly householdId = input.required<string>();
}
