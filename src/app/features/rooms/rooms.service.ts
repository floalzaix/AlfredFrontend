import { inject, Injectable } from "@angular/core";
import { map, Observable } from "rxjs";
import { AsyncHttpClient } from "../../core/services/async-http-client";
import {
  RoomNameRequest,
  RoomNameRequestSchema,
  RoomResponse,
  RoomResponseSchema,
  RoomSummary,
  RoomSummaryListSchema,
} from "./room.dto";

/**
 * Rooms of a household (PIE-01, PIE-02, PIE-05).
 *
 * Every member can list the rooms; only a household admin can
 * create, rename or delete one (the API answers 403 otherwise).
 */
@Injectable({ providedIn: "root" })
export class RoomsService {
  //
  //   Interfaces
  //

  private readonly httpClient = inject(AsyncHttpClient);

  //
  //   Methods
  //

  public getRooms(householdId: string): Observable<RoomSummary[]> {
    return this.httpClient
      .get<unknown>(RoomsService.roomsEndpoint(householdId))
      .pipe(map((response) => RoomSummaryListSchema.parse(response)));
  }

  public createRoom(householdId: string, request: RoomNameRequest): Observable<RoomResponse> {
    const payload = RoomNameRequestSchema.parse(request);
    return this.httpClient
      .post<unknown>({ endpoint: RoomsService.roomsEndpoint(householdId), json: payload })
      .pipe(map((response) => RoomResponseSchema.parse(response)));
  }

  public renameRoom(
    householdId: string,
    roomId: string,
    request: RoomNameRequest,
  ): Observable<RoomResponse> {
    const payload = RoomNameRequestSchema.parse(request);
    return this.httpClient
      .patch<unknown>({
        endpoint: `${RoomsService.roomsEndpoint(householdId)}/${roomId}`,
        json: payload,
      })
      .pipe(map((response) => RoomResponseSchema.parse(response)));
  }

  public deleteRoom(householdId: string, roomId: string): Observable<void> {
    return this.httpClient.delete<void>(`${RoomsService.roomsEndpoint(householdId)}/${roomId}`);
  }

  //
  //   Static functions
  //

  private static roomsEndpoint(householdId: string): string {
    return `/households/${householdId}/rooms`;
  }
}
