import { Component, effect, inject, input, output, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { ConfirmationService, MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { FloatLabelModule } from "primeng/floatlabel";
import { RouterLink } from "@angular/router";
import { InputTextModule } from "primeng/inputtext";
import { ApiError } from "../../../core/models/error";
import { RoomSummary } from "../room.dto";
import { RoomsService } from "../rooms.service";

/**
 * Rooms of one household.
 *
 * - PIE-02: every member sees the rooms and their device count.
 * - PIE-01: an admin creates a room.
 * - PIE-05: an admin renames (inline) or deletes a room.
 *
 * Admin-only controls are hidden for members; the API still
 * enforces the rule (403), the UI only avoids dead ends.
 */
@Component({
  imports: [
    ButtonModule,
    ConfirmDialogModule,
    FloatLabelModule,
    InputTextModule,
    ReactiveFormsModule,
    RouterLink,
  ],
  providers: [ConfirmationService],
  selector: "app-room-list-component",
  styleUrl: "./room-list.component.css",
  templateUrl: "./room-list.component.html",
})
export class RoomListComponent {
  //
  //   Interfaces
  //

  private readonly roomsService = inject(RoomsService);
  private readonly toastService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  readonly householdId = input.required<string>();
  readonly isAdmin = input(false);
  // Lets the page refresh the room names shown on the devices.
  readonly roomsChanged = output<void>();

  //
  //   State
  //

  readonly rooms = signal<RoomSummary[]>([]);
  readonly isLoading = signal(true);
  readonly isCreating = signal(false);
  readonly editingRoomId = signal<string | null>(null);
  readonly busyRoomId = signal<string | null>(null);

  //
  //   Forms
  //

  readonly createName = RoomListComponent.nameControl();
  readonly editName = RoomListComponent.nameControl();

  //
  //   Constructors
  //

  constructor() {
    // Reload when the page switches to another household.
    effect(() => this.loadRooms(this.householdId()));
  }

  //
  //   Methods
  //

  public loadRooms(householdId: string = this.householdId()): void {
    this.isLoading.set(true);
    this.roomsService.getRooms(householdId).subscribe({
      next: (rooms) => {
        this.rooms.set(rooms);
        this.isLoading.set(false);
      },
      error: (error: ApiError) => {
        this.isLoading.set(false);
        this.showError(error);
      },
    });
  }

  public createRoom(): void {
    if (this.createName.invalid || this.isCreating()) {
      this.createName.markAsTouched();
      return;
    }

    this.isCreating.set(true);
    this.roomsService
      .createRoom(this.householdId(), { name: this.createName.value.trim() })
      .subscribe({
        next: (room) => {
          this.isCreating.set(false);
          this.createName.reset("");
          this.toastService.add({
            severity: "success",
            summary: "Pièce créée",
            detail: `La pièce « ${room.name} » a été ajoutée au foyer.`,
            life: 5000,
          });
          this.roomsChanged.emit();
          this.loadRooms();
        },
        error: (error: ApiError) => {
          this.isCreating.set(false);
          this.showError(error);
        },
      });
  }

  public startEditing(room: RoomSummary): void {
    this.editName.reset(room.name);
    this.editingRoomId.set(room.id);
  }

  public cancelEditing(): void {
    this.editingRoomId.set(null);
  }

  public renameRoom(room: RoomSummary): void {
    if (this.editName.invalid || this.busyRoomId() !== null) {
      this.editName.markAsTouched();
      return;
    }

    const name = this.editName.value.trim();
    if (name === room.name) {
      this.cancelEditing();
      return;
    }

    this.busyRoomId.set(room.id);
    this.roomsService.renameRoom(this.householdId(), room.id, { name }).subscribe({
      next: (renamed) => {
        this.busyRoomId.set(null);
        this.editingRoomId.set(null);
        this.rooms.update((rooms) =>
          rooms.map((item) => (item.id === renamed.id ? { ...item, name: renamed.name } : item)),
        );
        this.toastService.add({
          severity: "success",
          summary: "Pièce renommée",
          detail: `La pièce s'appelle maintenant « ${renamed.name} ».`,
          life: 5000,
        });
        this.roomsChanged.emit();
      },
      error: (error: ApiError) => {
        this.busyRoomId.set(null);
        this.showError(error);
      },
    });
  }

  public confirmDelete(room: RoomSummary): void {
    const devices =
      room.deviceCount > 0
        ? ` Ses ${room.deviceCount} appareil(s) resteront dans le foyer, sans pièce.`
        : "";

    this.confirmationService.confirm({
      header: "Supprimer la pièce",
      message: `Voulez-vous vraiment supprimer la pièce « ${room.name} » ?${devices}`,
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Supprimer",
      rejectLabel: "Annuler",
      acceptButtonProps: { severity: "danger" },
      rejectButtonProps: { severity: "secondary", outlined: true },
      accept: () => this.deleteRoom(room),
    });
  }

  private deleteRoom(room: RoomSummary): void {
    this.busyRoomId.set(room.id);
    this.roomsService.deleteRoom(this.householdId(), room.id).subscribe({
      next: () => {
        this.busyRoomId.set(null);
        this.rooms.update((rooms) => rooms.filter((item) => item.id !== room.id));
        this.toastService.add({
          severity: "success",
          summary: "Pièce supprimée",
          detail: `La pièce « ${room.name} » a été supprimée.`,
          life: 5000,
        });
        this.roomsChanged.emit();
      },
      error: (error: ApiError) => {
        this.busyRoomId.set(null);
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

  //
  //   Static functions
  //

  // Same rules as the API: required, not blank, 100 chars max.
  private static nameControl(): FormControl<string> {
    return new FormControl("", {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/.*\S.*/), Validators.maxLength(100)],
    });
  }
}
