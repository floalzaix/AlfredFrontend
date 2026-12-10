import { Component, computed, effect, inject, input, signal } from "@angular/core";
import { DatePipe } from "@angular/common";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { InputTextModule } from "primeng/inputtext";
import { TagModule } from "primeng/tag";
import { ToastModule } from "primeng/toast";
import { ApiError } from "../../../core/models/error";
import { LogoutButtonComponent } from "../../../shared/components/logout-button/logout-button.component";
import { DeviceListComponent } from "../../devices/device-list.component/device-list.component";
import { HomeMembersComponent } from "../../home-members/home-members.component";
import { RoomListComponent } from "../../rooms/room-list.component/room-list.component";
import { HouseholdListItem } from "../household.dto";
import { HouseholdInviteCodeComponent } from "../invite-code.component/invite-code.component";
import { HouseholdsService } from "../households.service";
import { NotificationFeedComponent } from "../../notifications/notification-feed.component";

/**
 * One household: its header, its rooms and its devices.
 *
 * FOY-03: an admin renames the household inline. The rename
 * control is only shown to admins; a member who calls the API
 * anyway gets a 403, displayed as a toast.
 */
@Component({
  imports: [
    NotificationFeedComponent,
    ButtonModule,
    DatePipe,
    DeviceListComponent,
    HomeMembersComponent,
    HouseholdInviteCodeComponent,
    LogoutButtonComponent,
    InputTextModule,
    ReactiveFormsModule,
    RoomListComponent,
    RouterLink,
    TagModule,
    ToastModule,
  ],
  selector: "app-household-detail-component",
  styleUrl: "./household-detail.component.css",
  templateUrl: "./household-detail.component.html",
})
export class HouseholdDetailComponent {
  //
  //   Interfaces
  //

  private readonly householdsService = inject(HouseholdsService);
  private readonly toastService = inject(MessageService);

  readonly householdId = input.required<string>();

  //
  //   State
  //

  readonly household = signal<HouseholdListItem | null>(null);
  readonly isLoading = signal(true);
  readonly isEditing = signal(false);
  readonly isSaving = signal(false);
  readonly isAdmin = computed(() => this.household()?.role === "Admin");

  //
  //   Forms
  //

  readonly nameControl = new FormControl("", {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(/.*\S.*/), Validators.maxLength(100)],
  });

  //
  //   Constructors
  //

  constructor() {
    effect(() => this.loadHousehold(this.householdId()));
  }

  //
  //   Methods
  //

  public startEditing(): void {
    this.nameControl.reset(this.household()?.name ?? "");
    this.isEditing.set(true);
  }

  public cancelEditing(): void {
    this.isEditing.set(false);
  }

  public renameHousehold(): void {
    const household = this.household();
    if (!household || this.nameControl.invalid || this.isSaving()) {
      this.nameControl.markAsTouched();
      return;
    }

    const name = this.nameControl.value.trim();
    if (name === household.name) {
      this.cancelEditing();
      return;
    }

    this.isSaving.set(true);
    this.householdsService.renameHousehold(household.id, { name }).subscribe({
      next: () => {
        this.household.set({ ...household, name });
        this.isSaving.set(false);
        this.isEditing.set(false);
        this.toastService.add({
          severity: "success",
          summary: "Foyer renommé",
          detail: `Le foyer s'appelle maintenant « ${name} ».`,
          life: 5000,
        });
      },
      error: (error: ApiError) => {
        this.isSaving.set(false);
        this.showError(error);
      },
    });
  }

  private loadHousehold(householdId: string): void {
    this.isLoading.set(true);
    this.householdsService.getHousehold(householdId).subscribe({
      next: (household) => {
        this.household.set(household);
        this.isLoading.set(false);
      },
      error: (error: ApiError) => {
        this.isLoading.set(false);
        this.showError(error);
      },
    });
  }

  private showError(error: ApiError): void {
    this.toastService.add({
      severity: "error",
      summary: error.title,
      detail: error.detail,
      life: 10000,
    });
  }
}
