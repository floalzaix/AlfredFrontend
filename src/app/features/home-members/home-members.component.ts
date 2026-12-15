import { Component, computed, inject, input, signal } from "@angular/core";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { ConfirmationService, MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { TagModule } from "primeng/tag";
import { Tooltip } from "primeng/tooltip";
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
} from "rxjs";
import { ApiError } from "../../core/models/error";
import { AuthService } from "../auth/auth.service";
import { HomeMember } from "./home-members.dto";
import { HomeMembersService } from "./home-members.service";

type LoadState<T> =
  | { status: "loading" }
  | { status: "ready"; data: T }
  | { status: "error" };

/**
 * Members of the selected household (shown on its detail page).
 */
@Component({
  imports: [
    ButtonModule,
    ConfirmDialogModule,
    TagModule,
    Tooltip,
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

  readonly householdId = input.required<string>();
  readonly householdName = input<string>("");
  readonly isAdmin = input(false);

  //
  // State
  //

  readonly managing = signal(false);
  readonly currentUserId = toSignal(
    this.authService.getUser().pipe(
      map((user) => user.id),
      catchError(() => of(null)),
    ),
    { initialValue: null },
  );

  private readonly memberResult = toSignal(
    combineLatest([
      toObservable(this.householdId).pipe(distinctUntilChanged()),
      this.membersRefresh$.pipe(startWith(undefined)),
    ]).pipe(
      switchMap(([homeId]) =>
        this.load(
          this.homeMembersService.listMembers(homeId),
          "Impossible de charger les membres.",
        ).pipe(map((state) => ({ homeId, state }))),
      ),
    ),
    { initialValue: null },
  );

  readonly members = computed((): LoadState<HomeMember[]> | undefined => {
    const result = this.memberResult();
    return result && result.homeId === this.householdId()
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
    const homeId = this.householdId();
    if (!member.userId || this.managing() || !this.isAdmin()) {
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
    const homeId = this.householdId();
    if (!member.userId || this.managing() || !this.isAdmin()) {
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
