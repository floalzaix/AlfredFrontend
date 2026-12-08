import { Component, computed, effect, inject, input, signal } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { DialogModule } from "primeng/dialog";
import { SelectModule } from "primeng/select";
import { ToastModule } from "primeng/toast";
import { forkJoin, interval } from "rxjs";
import { ApiError } from "../../../core/models/error";
import { DeviceCardComponent } from "../../devices/device-card.component/device-card.component";
import { Device } from "../../devices/device.dto";
import { DevicesService } from "../../devices/devices.service";
import { HouseholdListItem } from "../../households/household.dto";
import { HouseholdsService } from "../../households/households.service";
import { RoomSummary } from "../room.dto";
import { RoomsService } from "../rooms.service";

const DEVICE_REFRESH_MS = 15_000;

interface SelectOption {
  label: string;
  value: string;
}

/**
 * One room, seen device by device.
 *
 * - PIE-04: every member sees the room's devices and sensors with
 *   their status and current values.
 * - PIE-03: an admin adds a device already connected to the
 *   household; a device in another room is moved here (one room at
 *   a time).
 * - PIE-06: an admin moves a device to another room or takes it out
 *   of the room. The device keeps its id, hence its history.
 * - CTL-01 to CTL-04: every member controls the room's devices; their
 *   states are refreshed every 15 s.
 */
@Component({
  imports: [
    ButtonModule,
    DeviceCardComponent,
    DialogModule,
    ReactiveFormsModule,
    RouterLink,
    SelectModule,
    ToastModule,
  ],
  selector: "app-room-detail-component",
  styleUrl: "./room-detail.component.css",
  templateUrl: "./room-detail.component.html",
})
export class RoomDetailComponent {
  //
  //   Interfaces
  //

  private readonly householdsService = inject(HouseholdsService);
  private readonly roomsService = inject(RoomsService);
  private readonly devicesService = inject(DevicesService);
  private readonly toastService = inject(MessageService);

  readonly householdId = input.required<string>();
  readonly roomId = input.required<string>();

  //
  //   State
  //

  readonly household = signal<HouseholdListItem | null>(null);
  readonly rooms = signal<RoomSummary[]>([]);
  readonly householdDevices = signal<Device[]>([]);
  readonly isLoading = signal(true);
  readonly busyDeviceId = signal<string | null>(null);
  readonly movingDevice = signal<Device | null>(null);

  readonly isAdmin = computed(() => this.household()?.role === "Admin");
  readonly room = computed(() => this.rooms().find((room) => room.id === this.roomId()) ?? null);
  readonly roomDevices = computed(() =>
    this.householdDevices().filter((device) => device.roomId === this.roomId()),
  );

  // PIE-03: only devices connected to the household and not already here.
  readonly addableDevices = computed<SelectOption[]>(() =>
    this.householdDevices()
      .filter((device) => device.roomId !== this.roomId())
      .map((device) => ({
        label: device.roomName
          ? `${device.name} (actuellement : ${device.roomName})`
          : `${device.name} (sans pièce)`,
        value: device.id,
      })),
  );

  readonly otherRooms = computed<SelectOption[]>(() =>
    this.rooms()
      .filter((room) => room.id !== this.roomId())
      .map((room) => ({ label: room.name, value: room.id })),
  );

  //
  //   Forms
  //

  readonly deviceToAdd = new FormControl<string | null>(null);
  readonly targetRoom = new FormControl<string | null>(null);

  //
  //   Constructors
  //

  constructor() {
    effect(() => this.load(this.householdId()));

    interval(DEVICE_REFRESH_MS)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.refreshStates());
  }

  //
  //   Methods
  //

  /**
   * The household device list carries each device's room, so it gives
   * both this room's devices (PIE-04) and the ones that can be added.
   */
  public load(householdId: string = this.householdId()): void {
    this.isLoading.set(true);
    forkJoin({
      household: this.householdsService.getHousehold(householdId),
      rooms: this.roomsService.getRooms(householdId),
      devices: this.devicesService.getDevices(householdId),
    }).subscribe({
      next: ({ household, rooms, devices }) => {
        this.household.set(household);
        this.rooms.set(rooms);
        this.householdDevices.set(devices);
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
    this.householdDevices.update((devices) =>
      devices.map((device) => (device.id === updated.id ? updated : device)),
    );
  }

  // CTL-04: silent background refresh ("Actualiser" reports errors).
  private refreshStates(): void {
    if (document.visibilityState !== "visible" || this.isLoading()) {
      return;
    }

    this.devicesService.getDevices(this.householdId()).subscribe({
      next: (devices) => this.householdDevices.set(devices),
      error: () => undefined,
    });
  }

  // PIE-03
  public addDevice(): void {
    const deviceId = this.deviceToAdd.value;
    if (!deviceId) {
      return;
    }

    this.move(deviceId, this.roomId(), (device) => {
      this.deviceToAdd.reset(null);
      return `« ${device.name} » est maintenant dans cette pièce.`;
    });
  }

  // PIE-06
  public openMove(device: Device): void {
    this.targetRoom.reset(null);
    this.movingDevice.set(device);
  }

  public confirmMove(): void {
    const device = this.movingDevice();
    const roomId = this.targetRoom.value;
    if (!device || !roomId) {
      return;
    }

    this.move(device.id, roomId, (moved) => {
      this.movingDevice.set(null);
      return `« ${moved.name} » a été déplacé dans ${moved.roomName}.`;
    });
  }

  // PIE-06: the device stays connected to the household, without a room.
  public removeFromRoom(device: Device): void {
    this.move(device.id, null, (moved) => `« ${moved.name} » n'est plus dans cette pièce.`);
  }

  private move(deviceId: string, roomId: string | null, successMessage: (device: Device) => string): void {
    this.busyDeviceId.set(deviceId);
    this.devicesService.moveDevice(this.householdId(), deviceId, roomId).subscribe({
      next: (moved) => {
        this.busyDeviceId.set(null);
        this.householdDevices.update((devices) =>
          devices.map((device) => (device.id === moved.id ? moved : device)),
        );
        this.toastService.add({
          severity: "success",
          summary: "Pièce mise à jour",
          detail: successMessage(moved),
          life: 5000,
        });
      },
      error: (error: ApiError) => {
        this.busyDeviceId.set(null);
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
