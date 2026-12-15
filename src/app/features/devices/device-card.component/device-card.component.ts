import { Component, input, output } from "@angular/core";
import { DatePipe } from "@angular/common";
import { TagModule } from "primeng/tag";
import { DeviceControlsComponent } from "../device-controls.component/device-controls.component";
import { SensorHistoryComponent } from "../sensor-history.component/sensor-history.component";
import {
  CYCLE_STATE_LABELS,
  DEVICE_PROTOCOL_LABELS,
  DEVICE_READING_LABELS,
  DEVICE_TYPE_ICONS,
  DEVICE_TYPE_LABELS,
  Device,
  DeviceReading,
} from "../device.dto";

/**
 * One device with its status, current values (APP-03, PIE-04, CTL-04, CAP-01)
 * and its controls (CTL-01 to CTL-03, for every member).
 *
 * Admin actions are projected by the parent
 * (<ng-content select="[deviceActions]">). deviceUpdated carries the
 * device's new state after a command so the parent list stays in sync.
 */
@Component({
  imports: [DeviceControlsComponent, TagModule, DatePipe, SensorHistoryComponent],
  selector: "app-device-card-component",
  styleUrl: "./device-card.component.css",
  templateUrl: "./device-card.component.html",
})
export class DeviceCardComponent {
  //
  //   Interfaces
  //

  readonly device = input.required<Device>();
  // The room page hides the room line: it is the page's room.
  readonly showRoom = input(true);
  // SUP-02 maintenance view: state only, no control at all.
  readonly readOnly = input(false);
  readonly deviceUpdated = output<Device>();

  //
  //   Fields
  //

  readonly typeLabels = DEVICE_TYPE_LABELS;
  readonly typeIcons = DEVICE_TYPE_ICONS;
  readonly protocolLabels = DEVICE_PROTOCOL_LABELS;

  //
  //   Methods
  //

  /** Type seul, ou type · modèle si le modèle n’est pas redondant. */
  public deviceMeta(): string {
    const type = this.typeLabels[this.device().model.type];
    const model = this.device().model.name?.trim() ?? "";
    const name = this.device().name?.trim() ?? "";
    if (!model || model === name || model === type) {
      return type;
    }
    return `${type} · ${model}`;
  }

  public readingLabel(reading: DeviceReading): string {
    return DEVICE_READING_LABELS[reading.key] ?? reading.key;
  }

  public readingValue(reading: DeviceReading): string {
    if (["presence", "occupancy"].includes(reading.key)) {
      return ["on", "true", "1", "present"].includes(reading.value) ? "Présence détectée" : "Aucune présence";
    }
    if (["opening", "contact"].includes(reading.key)) {
      return ["on", "true", "1", "open"].includes(reading.value) ? "Ouvert" : "Fermé";
    }
    if (reading.value === "on") {
      return "Allumé";
    }
    if (reading.value === "off") {
      return "Éteint";
    }
    // EVO-03: appliance cycle states.
    if (reading.key === "cycle") {
      return CYCLE_STATE_LABELS[reading.value] ?? reading.value;
    }

    const value = reading.value.replace(".", ",");
    return reading.unit ? `${value} ${reading.unit}` : value;
  }
}