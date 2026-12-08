import { inject, Service } from "@angular/core";
import { map, Observable } from "rxjs";
import { AsyncHttpClient } from "../../core/services/async-http-client";
import {
  CreateHouseholdRequest,
  CreateHouseholdRequestSchema,
  HouseholdListItem,
  HouseholdListSchema,
  HouseholdResponse,
  HouseholdResponseSchema,
  UpdateHouseholdRequest,
  UpdateHouseholdRequestSchema,
} from "./household.dto";

@Service()
export class HouseholdsService {
  private readonly httpClient = inject(AsyncHttpClient);

  public getHouseholds(): Observable<HouseholdListItem[]> {
    return this.httpClient.get<unknown>("/households").pipe(
      map((response) => HouseholdListSchema.parse(response)),
    );
  }

  /**
   * The API has no GET /households/{id}: the household is taken
   * from "my households", which also gives the caller's role.
   * Emits null when the user is not a member (or it does not exist).
   */
  public getHousehold(householdId: string): Observable<HouseholdListItem | null> {
    return this.getHouseholds().pipe(
      map((households) => households.find((household) => household.id === householdId) ?? null),
    );
  }

  /**
   * FOY-03: rename a household. The API answers 403 for a
   * plain member and 404 for a non-member.
   */
  public renameHousehold(householdId: string, request: UpdateHouseholdRequest): Observable<void> {
    const payload = UpdateHouseholdRequestSchema.parse(request);
    return this.httpClient.put<void>({ endpoint: `/households/${householdId}`, json: payload });
  }

  public deleteHousehold(householdId: string): Observable<void> {
    return this.httpClient.delete<void>(`/households/${householdId}`);
  }

  public leaveHousehold(householdId: string): Observable<void> {
    return this.httpClient.delete<void>(`/households/${householdId}/members/me`);
  }

  public createHousehold(request: CreateHouseholdRequest): Observable<HouseholdResponse> {
    const payload = CreateHouseholdRequestSchema.parse(request);
    return this.httpClient.post<unknown>({ endpoint: "/households", json: payload }).pipe(
      map((response) => HouseholdResponseSchema.parse(response)),
    );
  }
}
