import { inject, Service } from "@angular/core";
import { map, Observable, tap } from "rxjs";
import { User, UserSchema } from "../../core/models/user";
import { AsyncHttpClient } from "../../core/services/async-http-client";
import {
  ChangePasswordRequest,
  ChangePasswordRequestSchema,
  DeleteAccountRequest,
  DeleteAccountRequestSchema,
  PersonalDataExport,
  PersonalDataExportSchema,
  UpdateUsernameRequest,
  UpdateUsernameRequestSchema,
} from "./account.dto";

/**
 * Profile of the logged-in user (AUTH-05, AUTH-06, AUTH-07).
 *
 * Reading the current user stays in AuthService.getUser().
 */
@Service()
export class AccountService {
  //
  //   Interfaces
  //

  private readonly httpClient = inject(AsyncHttpClient);

  //
  //   Methods
  //

  // TEC-05: GET /auth/me/export — validated JSON for client-side download only (not stored).
  public exportPersonalData(): Observable<PersonalDataExport> {
    return this.httpClient
      .get<unknown>("/auth/me/export")
      .pipe(map((data) => PersonalDataExportSchema.parse(data)));
  }

  // AUTH-05: 409 when the username is already taken.
  public updateUsername(request: UpdateUsernameRequest): Observable<User> {
    const payload = UpdateUsernameRequestSchema.parse(request);
    return this.httpClient
      .patch<unknown>({ endpoint: "/auth/me/username", json: payload })
      .pipe(map((response) => UserSchema.parse(response)));
  }

  // AUTH-06: 403 when the current password is wrong. Other sessions are revoked.
  public changePassword(request: ChangePasswordRequest): Observable<void> {
    const payload = ChangePasswordRequestSchema.parse(request);
    return this.httpClient.put<void>({ endpoint: "/auth/me/password", json: payload });
  }

  // AUTH-07: 403 on wrong password, 409 when last admin of a household.
  public deleteAccount(request: DeleteAccountRequest): Observable<void> {
    const payload = DeleteAccountRequestSchema.parse(request);
    return this.httpClient
      .delete<void>("/auth/me", payload)
      .pipe(tap(() => localStorage.removeItem("access_token")));
  }
}
