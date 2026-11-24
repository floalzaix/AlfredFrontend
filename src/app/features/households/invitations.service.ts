import { inject, Service } from "@angular/core";
import { map } from "rxjs";
import { z } from "zod";
import { AsyncHttpClient } from "../../core/services/async-http-client";

const invitation = z.object({ invitationCode: z.string().length(16) });
const membership = z.object({ householdId: z.uuid() });

@Service()
export class InvitationsService {
  private readonly http = inject(AsyncHttpClient);

  generate(id: string) {
    return this.http.post<unknown>({ endpoint: `/households/${id}/invitation-code` })
      .pipe(map(result => invitation.parse(result).invitationCode));
  }

  join(code: string) {
    return this.http.post<unknown>({
      endpoint: "/households/memberships",
      json: { invitationCode: code },
    }).pipe(map(result => membership.parse(result)));
  }
}
