import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { DrawerModule } from 'primeng/drawer';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { ApiError } from '../../core/models/error';
import { FeedItem, NotificationsService } from './notifications.service';
import { categories, describe, displayActor, groupDays, normalize } from "./activity";

@Component({
  selector: "app-activity-history",
  imports: [DatePipe, NgTemplateOutlet, ButtonModule, DrawerModule, InputTextModule],
  templateUrl: "./activity-history.component.html",
  styleUrl: "./activity-history.component.css",
})
export class ActivityHistoryComponent {
  readonly householdId = input.required<string>();
  readonly items = input.required<FeedItem[]>();
  readonly categories = categories;
  readonly preview = computed(() => groupDays(this.items().slice(0, 5).map(describe)));
  readonly open = signal(false);
  readonly history = signal<FeedItem[]>([]);
  readonly loading = signal(false);
  readonly more = signal(false);
  readonly query = signal("");
  readonly actor = signal("");
  readonly day = signal("");
  readonly category = signal("");
  readonly displayActor = displayActor;
  readonly actors = computed(() =>
    [...new Set(this.history().map((row) => displayActor(row.username)))].sort(),
  );
  private readonly rows = computed(() => this.history().map(describe));
  readonly results = computed(() => {
    const term = normalize(this.query());
    return this.rows().filter(
      (row) =>
        (!this.actor() || displayActor(row.username) === this.actor()) &&
        (!this.category() || row.category.label === this.category()) &&
        (!this.day() || row.day === this.day()) &&
        normalize(displayActor(row.username) + " " + row.message).includes(term),
    );
  });
  readonly groups = computed(() => groupDays(this.results()));
  private readonly service = inject(NotificationsService);
  private readonly toast = inject(MessageService);
  private nextOffset = 0;
  private readonly offset = signal<number | null>(null);

  constructor() {
    effect(() => {
      this.householdId();
      this.close();
    });
    effect((onCleanup) => {
      const offset = this.offset();
      if (offset === null) return;
      const request = this.service.get(this.householdId(), true, offset).subscribe({
        next: (page) => {
          this.history.update((rows) => [
            ...new Map([...rows, ...page].map((row) => [row.id, row])).values(),
          ]);
          this.nextOffset = offset + page.length;
          this.more.set(page.length === 50);
          this.loading.set(false);
          this.offset.set(null);
        },
        error: (error: ApiError) => {
          this.toast.add({
            severity: 'error',
            summary: error.title,
            detail: error.detail,
            life: 10000,
          });
          this.loading.set(false);
          this.offset.set(null);
        },
      });
      onCleanup(() => request.unsubscribe());
    });
  }

  show(): void {
    // Keep the drawer stable while the preview polls for newer activity.
    this.history.set(this.items());
    this.nextOffset = this.items().length;
    this.more.set(this.items().length === 50);
    this.open.set(true);
  }

  loadMore(): void {
    this.loading.set(true);
    this.offset.set(this.nextOffset);
  }

  reset(): void {
    this.query.set("");
    this.actor.set("");
    this.day.set("");
    this.category.set("");
  }

  close(): void {
    this.open.set(false);
    this.offset.set(null);
    this.history.set([]);
    this.loading.set(false);
    this.reset();
  }
}
