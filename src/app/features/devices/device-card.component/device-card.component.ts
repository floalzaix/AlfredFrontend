import { Component, input, output } from "@angular/core";
import { TagModule } from "primeng/tag";
import { DeviceControlsComponent } from "../device-controls.component/device-controls.component";
import {
  DEVICE_PROTOCOL_LABELS,
  DEVICE_READING_LABELS,
  DEVICE_TYPE_ICONS,
  DEVICE_TYPE_LABELS,
  Device,
  DeviceReading,
} from "../device.dto";

/**
 * One device with its status, current values (APP-03, PIE-04, CTL-04)
 * and its controls (CTL-01 to CTL-03, for every member).
 *
 * Admin actions are projected by the parent
 * (<ng-content select="[deviceActions]">). deviceUpdated carries the
 * device's new state after a command so the parent list stays in sync.
 */
@Component({
  imports: [DeviceControlsComponent, TagModule],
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
}
