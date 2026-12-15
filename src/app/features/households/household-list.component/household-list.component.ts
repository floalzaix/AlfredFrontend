import { Component, inject, OnInit, signal } from "@angular/core";
import { DatePipe } from "@angular/common";
import { ButtonModule } from "primeng/button";
import { ToastModule } from "primeng/toast";
import { MessageService } from "primeng/api";
import { Router, RouterLink } from "@angular/router";
import { DialogModule } from "primeng/dialog";
import { Tooltip } from "primeng/tooltip";
import { AuthService } from "../../auth/auth.service";
import { CreateHouseholdComponent } from "../create-household.component/create-household.component";
import { HouseholdInvitationsComponent } from "../invitations.component/invitations.component";
import { ApiError } from "../../../core/models/error";
import { LogoutButtonComponent } from "../../../shared/components/logout-button/logout-button.component";
import { RevealDirective } from "../../../shared/components/reveal/reveal.directive";
import { HouseholdListItem } from "../household.dto";
import { HouseholdsService } from "../households.service";

@Component({
  imports: [
    ButtonModule,
    ToastModule,
    DialogModule,
    DatePipe,
    CreateHouseholdComponent,
    HouseholdInvitationsComponent,
    LogoutButtonComponent,
    RevealDirective,
    RouterLink,
    Tooltip,
  ],
  selector: "app-household-list-component",
  styleUrl: "./household-list.component.css",
  templateUrl: "./household-list.component.html",
})
export class HouseholdListComponent implements OnInit {
  private readonly householdsService = inject(HouseholdsService);
  private readonly toastService = inject(MessageService);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  readonly isPlatformAdmin = signal(false);
  readonly households = signal<HouseholdListItem[]>([]);
  readonly isLoading = signal(true);
  readonly hasLoaded = signal(false);
  readonly deletingHouseholdId = signal<string | null>(null);
  readonly leavingHouseholdId = signal<string | null>(null);
  readonly householdToLeave = signal<HouseholdListItem | null>(null);

  // Darker red keeps the leave controls at AA contrast in the light theme.
  readonly leaveButtonTokens = {
    root: {
      danger: {
        background: 'light-dark({red.700}, {red.400})',
        hoverBackground: 'light-dark({red.800}, {red.300})',
        activeBackground: 'light-dark({red.900}, {red.200})',
        borderColor: 'light-dark({red.700}, {red.400})',
        hoverBorderColor: 'light-dark({red.800}, {red.300})',
        activeBorderColor: 'light-dark({red.900}, {red.200})',
      },
    },
    text: { danger: { color: 'light-dark({red.700}, {red.400})' } },
  };

  //
  //   Methods
  //

  public confirmLeaveHousehold(): void {
    const household = this.householdToLeave();
    if (!household || this.leavingHouseholdId() !== null || this.deletingHouseholdId() !== null) {
      return;
    }

    this.leavingHouseholdId.set(household.id);
    this.householdsService.leaveHousehold(household.id).subscribe({
      next: () => {
        // Remove stale access immediately, even if a subsequent refresh fails.
        this.households.update((households) =>
          households.filter((item) => item.id !== household.id),
        );
        this.householdToLeave.set(null);
        this.leavingHouseholdId.set(null);
        this.toastService.add({
          severity: 'success',
          summary: 'Foyer quitté',
          detail: `Vous n'avez plus accès au foyer « ${household.name} ».`,
          life: 5000,
        });
      },
      error: (error: ApiError) => {
        this.leavingHouseholdId.set(null);
        this.householdToLeave.set(null);
        this.toastService.add({
          severity: 'error',
          summary: error.title,
          detail: error.detail,
          life: 10000,
        });
      },
    });
  }

  ngOnInit(): void {
    this.authService.getUser().subscribe({
      next: (user) => this.isPlatformAdmin.set(user.role === 'Admin'),
      error: (error: ApiError) =>
        this.toastService.add({
          severity: 'error',
          summary: error.title,
          detail: error.detail,
          life: 10000,
        }),
    });
    this.loadHouseholds();
  }

  public loadHouseholds(): void {
    this.isLoading.set(true);
    this.householdsService.getHouseholds().subscribe({
      next: (households) => {
        this.households.set(households);
        this.hasLoaded.set(true);
        this.isLoading.set(false);
      },
      error: (error: ApiError) => {
        this.hasLoaded.set(true);
        this.isLoading.set(false);
        this.toastService.add({
          severity: 'error',
          summary: error.title,
          detail: error.detail,
          life: 10000,
        });
      },
    });
  }

  // Opens the household page (rooms, devices, members, invites).
  public selectHousehold(householdId: string): void {
    void this.router.navigate(['/households', householdId]);
  }

  public deleteHousehold(household: HouseholdListItem): void {
    if (
      household.role !== 'Admin' ||
      this.deletingHouseholdId() !== null ||
      this.leavingHouseholdId() !== null
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer le foyer « ${household.name} » ? Cette action est définitive.`,
    );

    if (!confirmed) {
      return;
    }

    this.deletingHouseholdId.set(household.id);
    this.householdsService.deleteHousehold(household.id).subscribe({
      next: () => {
        this.toastService.add({
          severity: 'success',
          summary: 'Foyer supprimé',
          detail: `Le foyer « ${household.name} » a été supprimé.`,
          life: 5000,
        });
        this.deletingHouseholdId.set(null);
        this.loadHouseholds();
      },
      error: (error: ApiError) => {
        this.deletingHouseholdId.set(null);
        this.toastService.add({
          severity: 'error',
          summary: error.title,
          detail: error.detail,
          life: 10000,
        });
      },
    });
  }

  public onHouseholdCreated(): void {
    this.loadHouseholds();
  }
}
