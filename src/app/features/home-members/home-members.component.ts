import { Component, computed, inject, signal } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { ConfirmationService, MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { SelectModule } from "primeng/select";
import { TableModule } from "primeng/table";
import { ToastModule } from "primeng/toast";
import {
  catchError,
  combineLatest,
  distinctUntilChanged,
  finalize,
  map,
  Observable,
  of,
  startWith,
  Subject,
  switchMap,
  tap,
} from "rxjs";
import { ApiError } from "../../core/models/error";
import { AuthService } from "../auth/auth.service";
import { HomeMember } from "./home-members.dto";
import { HomeMembersService } from "./home-members.service";

type LoadState<T> =
  | { status: "loading" }
  | { status: "ready"; data: T }
  | { status: "error" };

@Component({
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    ConfirmDialogModule,
    SelectModule,
    TableModule,
    ToastModule,
  ],
  providers: [ConfirmationService],
  selector: "app-home-members-component",
  templateUrl: "./home-members.component.html",
  styleUrl: "./home-members.component.css",
})
export class HomeMembersComponent {
  //
  // Fields
  //

  private readonly homeMembersService = inject(HomeMembersService);
  private readonly authService = inject(AuthService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly membersRefresh$ = new Subject<void>();

  //
  // State
  //

  readonly homeSelection = new FormControl<string | null>(null);
  readonly managing = signal(false);
  readonly currentUserId = toSignal(
    this.authService.getUser().pipe(
      map((user) => user.id),
      catchError(() => of(null)),
    ),
    { initialValue: null },
  );

  private readonly selectedHomeId = toSignal(this.homeSelection.valueChanges, {
    initialValue: null,
  });

  private readonly memberResult = toSignal(
    combineLatest([
      this.homeSelection.valueChanges.pipe(
        startWith(this.homeSelection.value),
        distinctUntilChanged(),
      ),
      this.membersRefresh$.pipe(startWith(undefined)),
    ]).pipe(
      switchMap(([homeId]) => {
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

  readonly isAdmin = computed(() => this.selectedHome()?.role === "Admin");

  readonly members = computed((): LoadState<HomeMember[]> | undefined => {
    const result = this.memberResult();
    return result && result.homeId === this.selectedHomeId()
      ? result.state
      : undefined;
  });

  //
  // Methods
  //

  public promote(member: HomeMember): void {
    this.changeRole(member, "Admin");
  }

  public demote(member: HomeMember): void {
    this.changeRole(member, "Member");
  }

  public remove(member: HomeMember): void {
    const homeId = this.selectedHomeId();
    if (!homeId || !member.userId || this.managing() || !this.isAdmin()) {
      return;
    }

    this.confirmationService.confirm({
      message: `Retirer ${member.username} du foyer ?`,
      header: "Retirer un membre",
      acceptLabel: "Retirer",
      rejectLabel: "Annuler",
      accept: () => {
        this.managing.set(true);
        this.homeMembersService
          .removeMember(homeId, member.userId!)
          .pipe(finalize(() => this.managing.set(false)))
          .subscribe({
            next: () => {
              this.messageService.add({
                severity: "success",
                summary: "Membre retiré",
                detail: `${member.username} a quitté le foyer.`,
                life: 5000,
              });
              this.membersRefresh$.next();
            },
            error: (error: ApiError) => {
              this.messageService.add({
                severity: "error",
                summary: error.title,
                detail: error.detail,
                life: 10000,
              });
            },
          });
      },
    });
  }

  private changeRole(member: HomeMember, role: "Admin" | "Member"): void {
    const homeId = this.selectedHomeId();
    if (!homeId || !member.userId || this.managing() || !this.isAdmin()) {
      return;
    }

    this.managing.set(true);
    this.homeMembersService
      .changeRole(homeId, member.userId, role)
      .pipe(finalize(() => this.managing.set(false)))
      .subscribe({
        next: () => {
          this.messageService.add({
            severity: "success",
            summary: "Rôle mis à jour",
            detail: `${member.username} est maintenant ${
              role === "Admin" ? "administrateur" : "membre"
            }.`,
            life: 5000,
          });
          this.membersRefresh$.next();
        },
        error: (error: ApiError) => {
          this.messageService.add({
            severity: "error",
            summary: error.title,
            detail: error.detail,
            life: 10000,
          });
        },
      });
  }

  private load<T>(
    request: Observable<T>,
    summary: string,
  ): Observable<LoadState<T>> {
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
