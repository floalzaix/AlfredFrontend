import { Component, computed, effect, inject, input, output, signal } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { ColorPickerModule } from "primeng/colorpicker";
import { SliderModule } from "primeng/slider";
import { ToggleSwitchModule } from "primeng/toggleswitch";
import { debounceTime, Observable } from "rxjs";
import { ApiError } from "../../../core/models/error";
import { Device, DeviceCommand } from "../device.dto";
import { DevicesService } from "../devices.service";

/**
 * Controls of one device, for members and admins.
 *
 * - CTL-01: power switch (lights, plugs).
 * - CTL-02: brightness 0-100 % (lights) and color (color lights).
 * - CTL-03: shutter position 0 % (closed) to 100 % (open).
 *
 * Offline devices keep their controls disabled with a clear message;
 * the API refuses them anyway (409). Sliders and color send their
 * value once the user stops moving them.
 */
@Component({
  imports: [ButtonModule, ColorPickerModule, ReactiveFormsModule, SliderModule, ToggleSwitchModule],
  selector: "app-device-controls-component",
  styleUrl: "./device-controls.component.css",
  templateUrl: "./device-controls.component.html",
})
export class DeviceControlsComponent {
  //
  //   Interfaces
  //

  private readonly devicesService = inject(DevicesService);
  private readonly toastService = inject(MessageService);

  readonly device = input.required<Device>();
  readonly updated = output<Device>();

  //
  //   State
  //

  readonly isSending = signal(false);
  readonly isOnline = computed(() => this.device().status === "Online");
  readonly hasPower = computed(() => ["Light", "Plug"].includes(this.device().model.type));
  readonly hasBrightness = computed(() => this.device().model.type === "Light");
  readonly hasColor = computed(() => this.hasBrightness() && this.device().model.supportsColor);
  readonly hasPosition = computed(() => this.device().model.type === "Shutter");
  readonly hasControls = computed(
    () => this.hasPower() || this.hasBrightness() || this.hasPosition(),
  );

  //
  //   Forms
  //

  readonly power = new FormControl(false, { nonNullable: true });
  readonly brightness = new FormControl(0, { nonNullable: true });
  readonly color = new FormControl("#FFFFFF", { nonNullable: true });
  readonly position = new FormControl(0, { nonNullable: true });

  //
  //   Constructors
  //

  constructor() {
    // Controls follow the device state (CTL-04), without sending it back.
    effect(() => {
      const device = this.device();
      const enabled = device.status === "Online" && !this.isSending();
      const value = (key: string) => device.readings.find((reading) => reading.key === key)?.value;

      this.power.setValue(value("power") === "on", { emitEvent: false });
      this.brightness.setValue(Number(value("brightness") ?? 0), { emitEvent: false });
      this.color.setValue(value("color") ?? "#FFFFFF", { emitEvent: false });
      this.position.setValue(Number(value("position") ?? 0), { emitEvent: false });

      for (const control of [this.power, this.brightness, this.color, this.position]) {
        if (enabled) {
          control.enable({ emitEvent: false });
        } else {
          control.disable({ emitEvent: false });
        }
      }
    });

    this.power.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((power) => this.send({ power }));
    this.brightness.valueChanges
      .pipe(debounceTime(400), takeUntilDestroyed())
      .subscribe((brightness) => this.send({ brightness: Math.round(brightness) }));
    this.color.valueChanges
      .pipe(debounceTime(400), takeUntilDestroyed())
      .subscribe((color) => this.send({ color: NormalizeColor(color) }));
    this.position.valueChanges
      .pipe(debounceTime(400), takeUntilDestroyed())
      .subscribe((position) => this.send({ position: Math.round(position) }));
  }

  //
  //   Methods
  //

  // CTL-03 shortcuts.
  public setPosition(position: number): void {
    this.position.setValue(position, { emitEvent: false });
    this.send({ position });
  }

  private send(command: DeviceCommand): void {
    const device = this.device();
    if (device.status !== "Online") {
      return;
    }

    this.isSending.set(true);
    const request: Observable<Device> = this.devicesService.sendCommand(
      device.householdId,
      device.id,
      command,
    );

    request.subscribe({
      next: (updatedDevice) => {
        this.isSending.set(false);
        this.updated.emit(updatedDevice);
      },
      error: (error: ApiError) => {
        this.isSending.set(false);
        // Put the controls back to the last known state.
        this.updated.emit({ ...device });
        this.toastService.add({
          severity: "error",
          summary: error.title,
          detail: error.detail,
          life: 10000,
        });
      },
    });
  }
}

// The color picker may answer without "#" or in lower case.
function NormalizeColor(color: string): string {
  const hex = color.startsWith("#") ? color.slice(1) : color;
  return `#${hex.toUpperCase()}`;
}
