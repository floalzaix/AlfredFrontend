import { Component, effect, inject, input, output, signal } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { ConfirmationService, MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { forkJoin, interval } from "rxjs";
import { ApiError } from "../../../core/models/error";
import { RoomSummary } from "../../rooms/room.dto";
import { RoomsService } from "../../rooms/rooms.service";
import { Routine } from "../../routines/routine.dto";
import { RoutinesService } from "../../routines/routines.service";
import { DeviceCardComponent } from "../device-card.component/device-card.component";
import { DeviceFormComponent } from "../device-form.component/device-form.component";
import { Device } from "../device.dto";
import { DevicesService } from "../devices.service";

/**
 * Devices of one household.
 *
 * - APP-03: every member sees name, type, room, status and values.
 * - APP-02 / APP-05: an admin connects or edits a device (dialog).
 * - APP-06: an admin removes a device after confirmation.
 *
 * - CTL-01 to CTL-04: every member controls the devices; states are
 *   refreshed every 15 s so they match the real devices.
 *
 * Emits devicesChanged so the page can refresh the room counters.
 */
const DEVICE_REFRESH_MS = 15_000;

@Component({
  imports: [ButtonModule, ConfirmDialogModule, DeviceCardComponent, DeviceFormComponent],
  providers: [ConfirmationService],
  selector: "app-device-list-component",
  styleUrl: "./device-list.component.css",
  templateUrl: "./device-list.component.html",
})
export class DeviceListComponent {
  //
  //   Interfaces
  //

  private readonly devicesService = inject(DevicesService);
  private readonly roomsService = inject(RoomsService);
  private readonly routinesService = inject(RoutinesService);
  private readonly toastService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  readonly householdId = input.required<string>();
  readonly isAdmin = input(false);
  readonly devicesChanged = output<void>();

  //
  //   State
  //

  readonly devices = signal<Device[]>([]);
  readonly rooms = signal<RoomSummary[]>([]);
  readonly isLoading = signal(true);
  readonly isFormVisible = signal(false);
  readonly editedDevice = signal<Device | null>(null);
  readonly deletingDeviceId = signal<string | null>(null);

  //
  //   Constructors
  //

  constructor() {
    effect(() => this.load(this.householdId()));

    // CTL-04: keep the displayed states up to date while the tab is visible.
    interval(DEVICE_REFRESH_MS)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.refreshStates());
  }

  //
  //   Methods
  //

  // Devices and rooms (for the room picker) are loaded together.
  public load(householdId: string = this.householdId()): void {
    this.isLoading.set(true);
    forkJoin({
      devices: this.devicesService.getDevices(householdId),
      rooms: this.roomsService.getRooms(householdId),
    }).subscribe({
      next: ({ devices, rooms }) => {
        this.devices.set(devices);
        this.rooms.set(rooms);
        this.isLoading.set(false);
      },
      error: (error: ApiError) => {
        this.isLoading.set(false);
        this.showError(error);
      },
    });
  }

  // After a command (CTL-01 to CTL-03): show the device's new state.
  public replaceDevice(updated: Device): void {
    this.devices.update((devices) =>
      devices.map((device) => (device.id === updated.id ? updated : device)),
    );
  }

  /**
   * Silent background refresh: errors are not toasted every 15 s, the
   * "Actualiser" button reports them.
   */
  private refreshStates(): void {
    if (document.visibilityState !== "visible" || this.isLoading()) {
      return;
    }

    this.devicesService.getDevices(this.householdId()).subscribe({
      next: (devices) => this.devices.set(devices),
      error: () => undefined,
    });
  }

  public openConnect(): void {
    this.editedDevice.set(null);
    this.isFormVisible.set(true);
  }

  public openEdit(device: Device): void {
    this.editedDevice.set(device);
    this.isFormVisible.set(true);
  }

  public onSaved(): void {
    this.load();
    this.devicesChanged.emit();
  }

  /**
   * APP-06: the confirmation lists the routines that use the device.
   * Its actions will be removed from them; a trigger or condition on
   * it will no longer fire (see the backend DeviceService).
   */
  public confirmDelete(device: Device): void {
    this.routinesService.getRoutines(this.householdId()).subscribe({
      next: (routines) => this.askDelete(device, routines.filter((routine) => DeviceListComponent.uses(routine, device.id))),
      // Routines unavailable: still let the admin decide.
      error: () => this.askDelete(device, []),
    });
  }

  private askDelete(device: Device, routines: Routine[]): void {
    const usage =
      routines.length === 0
        ? ""
        : ` Il est utilisé par ${routines.length > 1 ? "les routines" : "la routine"} ${routines
            .map((routine) => `« ${routine.name} »`)
            .join(", ")} : ses actions y seront retirées et un déclencheur ou une condition sur lui ne fonctionnera plus.`;

    this.confirmationService.confirm({
      header: "Supprimer l'appareil",
      message: `Voulez-vous vraiment retirer « ${device.name} » du foyer ? Il ne sera plus possible d'interagir avec lui.${usage}`,
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Supprimer",
      rejectLabel: "Annuler",
      acceptButtonProps: { severity: "danger" },
      rejectButtonProps: { severity: "secondary", outlined: true },
      accept: () => this.deleteDevice(device),
    });
  }

  private static uses(routine: Routine, deviceId: string): boolean {
    return (
      routine.trigger.deviceId === deviceId ||
      routine.conditions.some((condition) => condition.deviceId === deviceId) ||
      routine.actions.some((action) => action.deviceId === deviceId)
    );
  }

  private deleteDevice(device: Device): void {
    this.deletingDeviceId.set(device.id);
    this.devicesService.deleteDevice(this.householdId(), device.id).subscribe({
      next: () => {
        this.deletingDeviceId.set(null);
        this.devices.update((devices) => devices.filter((item) => item.id !== device.id));
        this.devicesChanged.emit();
        this.toastService.add({
          severity: "success",
          summary: "Appareil supprimé",
          detail: `« ${device.name} » a été retiré du foyer.`,
          life: 5000,
        });
      },
      error: (error: ApiError) => {
        this.deletingDeviceId.set(null);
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
