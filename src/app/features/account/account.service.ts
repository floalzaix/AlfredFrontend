import { inject, Service } from "@angular/core";
import { map, Observable, tap } from "rxjs";
import { User, UserSchema } from "../../core/models/user";
import { AsyncHttpClient } from "../../core/services/async-http-client";
import {
  ChangePasswordRequest,
  ChangePasswordRequestSchema,
  DeleteAccountRequest,
  DeleteAccountRequestSchema,
  UpdateUsernameRequest,
  UpdateUsernameRequestSchema,
  PersonalDataExportSchema,
} from "./account.dto";

/**
 * Profile of the logged-in user (AUTH-05, AUTH-06, AUTH-07).
 *
 * Reading the current user stays in AuthService.getUser().
 */
@Service()
export class AccountService {
  public exportPersonalData() {
    return this.httpClient.get<unknown>("/auth/me/export").pipe(map(data => PersonalDataExportSchema.parse(data)));
  }
  //
  //   Interfaces
  //

  private readonly httpClient = inject(AsyncHttpClient);

  //
  //   Methods
  //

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
