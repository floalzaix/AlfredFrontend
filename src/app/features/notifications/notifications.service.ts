import { inject, Service } from "@angular/core";
import { map } from "rxjs";
import { z } from "zod";
import { AsyncHttpClient } from "../../core/services/async-http-client";

const NotificationSchema = z.object({
  id: z.string().uuid(), occurredAt: z.string(), message: z.string(),
  householdId: z.string().uuid(), deviceId: z.string().uuid(), kind: z.string(),
});
const ActivitySchema = z.object({
  id: z.string().uuid(), occurredAt: z.string(), message: z.string(), username: z.string(),
});
export type FeedItem = { id: string; occurredAt: string; message: string; username?: string };

/** Household-scoped, server-authorized feeds. */
@Service()
export class NotificationsService {
  private readonly http = inject(AsyncHttpClient);

  public get(householdId: string, activity: boolean, offset: number) {
    return this.http.get<unknown>(`/households/${householdId}/${activity ? "activity" : "notifications"}?offset=${offset}`)
      .pipe(map((response): FeedItem[] => activity
        ? z.array(ActivitySchema).parse(response)
        : z.array(NotificationSchema).parse(response)));
  }
}
