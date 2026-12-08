import { Component, computed, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { MessageService } from "primeng/api";
import { SelectModule } from "primeng/select";
import { TableModule } from "primeng/table";
import { ToastModule } from "primeng/toast";
import {
  catchError, distinctUntilChanged, map, Observable, of, startWith, switchMap, tap,
} from "rxjs";
import { ApiError } from "../../core/models/error";
import { HomeMember } from "./home-members.dto";
import { HomeMembersService } from "./home-members.service";

type LoadState<T> =
  | { status: "loading" }
  | { status: "ready"; data: T }
  | { status: "error" };

@Component({
  imports: [ReactiveFormsModule, SelectModule, TableModule, ToastModule],
  selector: "app-home-members-component",
  templateUrl: "./home-members.component.html",
  styleUrl: "./home-members.component.css",
})
export class HomeMembersComponent {
  private readonly homeMembersService = inject(HomeMembersService);
  private readonly messageService = inject(MessageService);

  readonly homeSelection = new FormControl<string | null>(null);
  private readonly selectedHomeId = toSignal(this.homeSelection.valueChanges, { initialValue: null });
  private readonly memberResult = toSignal(
    this.homeSelection.valueChanges.pipe(
      distinctUntilChanged(),
      switchMap((homeId) => {
        if (homeId === null) {
          return of(null);
        }

        return this.load(
          this.homeMembersService.listMembers(homeId),
          "Impossible de charger les membres.",
        ).pipe(map((state) => ({ homeId, state })));
      }),
    ),
    { initialValue: null },
  );

  readonly homes = toSignal(
    this.load(
      this.homeMembersService.listHomes().pipe(
        tap((homes) => {
          if (homes.length === 1) {
            this.homeSelection.setValue(homes[0].id);
          }
        }),
      ),
      "Impossible de charger vos foyers.",
    ),
    { initialValue: { status: "loading" } },
  );

  readonly selectedHome = computed(() => {
    const homes = this.homes();
    return homes.status === "ready"
      ? homes.data.find((home) => home.id === this.selectedHomeId())
      : undefined;
  });

  readonly members = computed((): LoadState<HomeMember[]> | undefined => {
    const result = this.memberResult();
    return result && result.homeId === this.selectedHomeId() ? result.state : undefined;
  });

  private load<T>(request: Observable<T>, summary: string): Observable<LoadState<T>> {
    return request.pipe(
      map((data): LoadState<T> => ({ status: "ready", data })),
      catchError((error: unknown) => {
        this.messageService.add({
          severity: "error",
          summary,
          detail: error instanceof ApiError ? error.detail : undefined,
          life: 10000,
        });
        return of<LoadState<T>>({ status: "error" });
      }),
      startWith<LoadState<T>>({ status: "loading" }),
    );
  }
}
