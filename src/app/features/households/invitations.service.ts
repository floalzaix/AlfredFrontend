import { inject, Service } from "@angular/core";
import { map } from "rxjs";
import { z } from "zod";
import { AsyncHttpClient } from "../../core/services/async-http-client";

const invitation = z.object({ invitationCode: z.string().length(16) });
const member = z.object({ userId: z.uuid(), username: z.string(), role: z.union([z.literal(0), z.literal(1)]) });
export type HouseholdMember = z.infer<typeof member>;
const membership = z.object({ householdId: z.uuid() });

@Service()
export class InvitationsService {
  private readonly http = inject(AsyncHttpClient);

  generate(id: string) {
    return this.http.post<unknown>({ endpoint: `/households/${id}/invitation-code` })
      .pipe(map(result => invitation.parse(result).invitationCode));
  }

  members(id: string) {
    return this.http.get<unknown>(`/households/${id}/members`).pipe(map(result => z.array(member).parse(result)));
  }
  changeRole(id: string, userId: string, role: "Admin" | "Member") {
    return this.http.put<void>({ endpoint: `/households/${id}/members/${userId}/role`, json: { role } });
  }
  remove(id: string, userId: string) {
    return this.http.delete<void>(`/households/${id}/members/${userId}`);
  }
  regenerate(id: string) {
    return this.http.post<unknown>({ endpoint: `/households/${id}/invitation-code/regenerate` })
      .pipe(map(result => invitation.parse(result).invitationCode));
  }
  revoke(id: string) {
    return this.http.delete<void>(`/households/${id}/invitation-code`);
  }

  join(code: string) {
    return this.http.post<unknown>({
      endpoint: "/households/memberships",
      json: { invitationCode: code },
    }).pipe(map(result => membership.parse(result)));
  }
}
