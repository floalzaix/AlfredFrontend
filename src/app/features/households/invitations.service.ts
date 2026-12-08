import { inject, Service } from "@angular/core";
import { map, Observable } from "rxjs";
import { AsyncHttpClient } from "../../core/services/async-http-client";
import {
  InvitationCodeResponseSchema,
  JoinedHouseholdResponse,
  JoinedHouseholdResponseSchema,
} from "./invitation.dto";

@Service()
export class InvitationsService {
  //
  // Fields
  //

  private readonly httpClient = inject(AsyncHttpClient);

  //
  // Methods
  //

  public generateInvitationCode(householdId: string): Observable<string> {
    return this.httpClient
      .post<unknown>({ endpoint: `/households/${householdId}/invitation-code` })
      .pipe(map((response) => InvitationCodeResponseSchema.parse(response).invitationCode));
  }

  public joinByInvitationCode(invitationCode: string): Observable<JoinedHouseholdResponse> {
    return this.httpClient
      .post<unknown>({
        endpoint: "/households/memberships",
        json: { invitationCode },
      })
      .pipe(map((response) => JoinedHouseholdResponseSchema.parse(response)));
  }

  public regenerateInvitationCode(householdId: string): Observable<string> {
    return this.httpClient
      .post<unknown>({
        endpoint: `/households/${householdId}/invitation-code/regenerate`,
      })
      .pipe(
        map((response) =>
          InvitationCodeResponseSchema.parse(response).invitationCode
        ),
      );
  }

  public revokeInvitationCode(householdId: string): Observable<void> {
    return this.httpClient.delete<void>(
      `/households/${householdId}/invitation-code`,
    );
  }
}
