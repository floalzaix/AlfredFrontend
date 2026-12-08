import { Component, computed, effect, inject, input, signal } from "@angular/core";
import { DatePipe } from "@angular/common";
import { ButtonModule } from "primeng/button";
import { DialogModule } from "primeng/dialog";
import { ChartModule } from "primeng/chart";
import { TableModule } from "primeng/table";
import type { ChartData, ChartOptions } from "chart.js";
import { ApiError } from "../../../core/models/error";
import { DEVICE_READING_LABELS, Device, SensorHistory, SensorPeriod } from "../device.dto";
import { DevicesService } from "../devices.service";

/** CAP-02: actual recorded measurements; changing periods cancels the previous request. */
@Component({
  selector: "app-sensor-history-component",
  imports: [ButtonModule, DialogModule, ChartModule, TableModule, DatePipe],
  templateUrl: "./sensor-history.component.html",
  styleUrl: "./sensor-history.component.css",
})
export class SensorHistoryComponent {
  //
  //   State
  //

  readonly device = input.required<Device>();
  readonly visible = signal(false);
  readonly period = signal<SensorPeriod>("24h");
  readonly history = signal<SensorHistory | null>(null);
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);
  readonly labels = DEVICE_READING_LABELS;
  private readonly devicesService = inject(DevicesService);

  readonly series = computed(() => {
    const history = this.history();
    if (!history) return [];
    return [...new Set(history.readings.map((reading) => reading.key))].flatMap((key) => {
      const readings = history.readings.filter((reading) => reading.key === key);
      const points = readings.map((reading) => ({
        x: Date.parse(reading.measuredAt), y: this.numericValue(reading.value),
      })).filter((point): point is { x: number; y: number } => point.y !== null);
      if (points.length === 0) return [];
      const unit = readings[0].unit ?? "";
      const label = `${this.labels[key] ?? key}${unit ? ` (${unit})` : ""}`;
      const primary = getComputedStyle(document.documentElement).getPropertyValue("--app-primary").trim() || "#3b82f6";
      const data: ChartData<"line"> = { datasets: [{
        label, data: points, borderColor: primary, backgroundColor: primary,
        pointRadius: points.length === 1 ? 4 : 2, borderWidth: 2, tension: 0,
        spanGaps: history.period === "24h" ? 10 * 60000 : 60 * 60000,
      }] };
      const text = getComputedStyle(document.documentElement).getPropertyValue("--app-text").trim();
      const options: ChartOptions<"line"> = {
        responsive: true, maintainAspectRatio: false, animation: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { title: (items) => new Date(items[0].parsed.x ?? 0).toLocaleString("fr-FR") } },
        },
        scales: {
          x: { type: "linear", min: Date.parse(history.from), max: Date.parse(history.to),
            ticks: { color: text, maxTicksLimit: 6, callback: (value) => new Date(Number(value)).toLocaleString("fr-FR", {
              day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
            }) } },
          y: { ticks: { color: text }, title: { display: !!unit, text: unit, color: text } },
        },
      };
      return [{ key, label, data, options }];
    });
  });

  //
  //   Constructors
  //

  constructor() {
    effect((onCleanup) => {
      const device = this.device();
      const period = this.period();
      if (!this.visible()) return;
      this.isLoading.set(true);
      this.error.set(null);
      this.history.set(null);
      const request = this.devicesService.getSensorHistory(device.householdId, device.id, period).subscribe({
        next: (history) => { this.history.set(history); this.isLoading.set(false); },
        error: (error: ApiError) => {
          this.error.set(error.detail || "Impossible de charger l'historique du capteur.");
          this.isLoading.set(false);
        },
      });
      onCleanup(() => request.unsubscribe());
    });
  }

  private numericValue(value: string): number | null {
    if (["on", "true", "open", "present"].includes(value.toLowerCase())) return 1;
    if (["off", "false", "closed", "absent"].includes(value.toLowerCase())) return 0;
    if (value.trim() === "") return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }
}
