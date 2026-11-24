import { inject, Injectable } from "@angular/core";
import { map, Observable } from "rxjs";
import { AsyncHttpClient } from "../../core/services/async-http-client";
import {
  CreateHouseholdRequest,
  CreateHouseholdRequestSchema,
  HouseholdListItem,
  HouseholdListSchema,
  HouseholdResponse,
  HouseholdResponseSchema,
} from "./household.dto";

@Injectable({ providedIn: "root" })
export class HouseholdsService {
  private readonly httpClient = inject(AsyncHttpClient);

  public getHouseholds(): Observable<HouseholdListItem[]> {
    return this.httpClient.get<unknown>("/households").pipe(
      map((response) => HouseholdListSchema.parse(response)),
    );
  }

  public deleteHousehold(householdId: string): Observable<void> {
    return this.httpClient.delete<void>(`/households/${householdId}`);
  }

  public createHousehold(request: CreateHouseholdRequest): Observable<HouseholdResponse> {
    const payload = CreateHouseholdRequestSchema.parse(request);
    return this.httpClient.post<unknown>({ endpoint: "/households", json: payload }).pipe(
      map((response) => HouseholdResponseSchema.parse(response)),
    );
  }
}
