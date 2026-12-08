import { inject, Service } from "@angular/core";
import { map } from "rxjs";
import { AsyncHttpClient } from "../../core/services/async-http-client";
import { HomeMembersSchema, HomesSchema } from "./home-members.dto";

@Service()
export class HomeMembersService {
  private readonly httpClient = inject(AsyncHttpClient);

  public listHomes() {
    return this.httpClient.get<unknown>("/households").pipe(
      map((response) => HomesSchema.parse(response)),
    );
  }

  public listMembers(homeId: string) {
    return this.httpClient.get<unknown>(`/households/${homeId}/members`).pipe(
      map((response) => HomeMembersSchema.parse(response)),
    );
  }
}
