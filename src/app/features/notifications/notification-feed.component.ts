import { ActivityHistoryComponent } from "./activity-history.component";
import { Component, effect, inject, input, signal } from "@angular/core";
import { DatePipe } from "@angular/common";
import { ButtonModule } from "primeng/button";
import { MessageService } from "primeng/api";
import { Tooltip } from "primeng/tooltip";
import { catchError, EMPTY, startWith, Subject, switchMap, timer, merge } from "rxjs";
import { ApiError } from "../../core/models/error";
import { FeedItem, NotificationsService } from "./notifications.service";

/** Poll only while mounted; switching household or page cancels the previous request. */
@Component({
  selector: "app-notification-feed",
  imports: [DatePipe, ButtonModule, ActivityHistoryComponent, Tooltip],
  templateUrl: "./notification-feed.component.html",
  styleUrl: "./notification-feed.component.css",
})
export class NotificationFeedComponent {
  readonly householdId = input.required<string>();
  readonly activity = input(false);
  readonly items = signal<FeedItem[]>([]);
  readonly offset = signal(0);
  readonly loading = signal(true);
  readonly failed = signal(false);
  private readonly service = inject(NotificationsService);
  private readonly toast = inject(MessageService);
  private readonly refreshRequests = new Subject<void>();

  constructor() {
    effect(() => {
      this.householdId();
      this.offset.set(0);
    });

    effect((onCleanup) => {
      const householdId = this.householdId();
      const activity = this.activity();
      const offset = this.offset();
      let previousIds: Set<string> | null = null;
      this.items.set([]);
      this.loading.set(true);
      const subscription = merge(timer(30000, 30000), this.refreshRequests).pipe(
        startWith(0),
        switchMap(() => this.service.get(householdId, activity, offset).pipe(
          catchError((error: ApiError) => {
            this.loading.set(false);
            this.failed.set(true);
            this.toast.add({ severity: "error", summary: error.title, detail: error.detail, life: 10000 });
            return EMPTY;
          }),
        )),
      ).subscribe((items) => {
        if (!activity && offset === 0 && previousIds) {
          const fresh = items.filter((item) => !previousIds!.has(item.id));
          if (fresh.length) this.toast.add({ severity: "warn", summary: "Nouvelle alerte du foyer",
            detail: fresh.length === 1 ? fresh[0].message : `${fresh.length} nouvelles alertes à consulter.`, life: 10000 });
        }
        previousIds = new Set(items.map((item) => item.id));
        this.items.set(items);
        this.failed.set(false);
        this.loading.set(false);
      });
      onCleanup(() => subscription.unsubscribe());
    });
  }

  refresh(): void { this.loading.set(true); this.refreshRequests.next(); }
  previous(): void { this.offset.update((offset) => Math.max(0, offset - 50)); }
  next(): void { this.offset.update((offset) => offset + 50); }
}
