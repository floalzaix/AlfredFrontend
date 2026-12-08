import { Component, effect, inject, input, output, signal } from "@angular/core";
import { ConfirmationService, MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { TagModule } from "primeng/tag";
import { forkJoin } from "rxjs";
import { ApiError } from "../../../core/models/error";
import { RoomSummary } from "../../rooms/room.dto";
import { RoomsService } from "../../rooms/rooms.service";
import { DeviceFormComponent } from "../device-form.component/device-form.component";
import {
  DEVICE_PROTOCOL_LABELS,
  DEVICE_READING_LABELS,
  DEVICE_TYPE_ICONS,
  DEVICE_TYPE_LABELS,
  Device,
  DeviceReading,
} from "../device.dto";
import { DevicesService } from "../devices.service";

/**
 * Devices of one household.
 *
 * - APP-03: every member sees name, type, room, status and values.
 * - APP-02 / APP-05: an admin connects or edits a device (dialog).
 * - APP-06: an admin removes a device after confirmation.
 *
 * Emits devicesChanged so the page can refresh the room counters.
 */
@Component({
  imports: [ButtonModule, ConfirmDialogModule, DeviceFormComponent, TagModule],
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

  readonly typeLabels = DEVICE_TYPE_LABELS;
  readonly typeIcons = DEVICE_TYPE_ICONS;
  readonly protocolLabels = DEVICE_PROTOCOL_LABELS;

  //
  //   Constructors
  //

  constructor() {
    effect(() => this.load(this.householdId()));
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

  public confirmDelete(device: Device): void {
    this.confirmationService.confirm({
      header: "Supprimer l'appareil",
      message: `Voulez-vous vraiment retirer « ${device.name} » du foyer ? Il ne sera plus possible d'interagir avec lui.`,
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Supprimer",
      rejectLabel: "Annuler",
      acceptButtonProps: { severity: "danger" },
      rejectButtonProps: { severity: "secondary", outlined: true },
      accept: () => this.deleteDevice(device),
    });
  }

  public readingLabel(reading: DeviceReading): string {
    return DEVICE_READING_LABELS[reading.key] ?? reading.key;
  }

  public readingValue(reading: DeviceReading): string {
    if (reading.value === "on") {
      return "Allumé";
    }
    if (reading.value === "off") {
      return "Éteint";
    }

    const value = reading.value.replace(".", ",");
    return reading.unit ? `${value} ${reading.unit}` : value;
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
