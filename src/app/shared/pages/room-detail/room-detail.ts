import { Component, input } from "@angular/core";
import { RoomDetailComponent } from "../../../features/rooms/room-detail.component/room-detail.component";

/**
 * Route /households/:householdId/rooms/:roomId (PIE-03/04/06) —
 * params bound through withComponentInputBinding().
 */
@Component({
  imports: [RoomDetailComponent],
  selector: "app-room-detail-page",
  styleUrl: "./room-detail.css",
  templateUrl: "./room-detail.html",
})
export class RoomDetailPage {
  readonly householdId = input.required<string>();
  readonly roomId = input.required<string>();
}
