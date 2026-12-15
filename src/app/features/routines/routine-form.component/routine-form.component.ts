import { Component, computed, effect, inject, input, model, output, signal, untracked } from "@angular/core";
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { DialogModule } from "primeng/dialog";
import { InputNumberModule } from "primeng/inputnumber";
import { InputTextModule } from "primeng/inputtext";
import { SelectModule } from "primeng/select";
import { SelectButtonModule } from "primeng/selectbutton";
import { ToggleSwitchModule } from "primeng/toggleswitch";
import { ApiError } from "../../../core/models/error";
import { CYCLE_ACTION_LABELS, CycleAction, Device, DEVICE_READING_LABELS, hasCycle } from "../../devices/device.dto";
import {
  DAY_LABELS,
  Day,
  DaySchema,
  Operator,
  OPERATOR_LABELS,
  Routine,
  SaveRoutine,
  TriggerType,
} from "../routine.dto";
import { RoutinesService } from "../routines.service";

interface Option<T> {
  label: string;
  value: T;
}

type ConditionForm = FormGroup<{
  type: FormControl<"DeviceValue" | "TimeWindow">;
  deviceId: FormControl<string | null>;
  readingKey: FormControl<string | null>;
  operator: FormControl<Operator | null>;
  value: FormControl<string | null>;
  from: FormControl<string | null>;
  to: FormControl<string | null>;
}>;

type ActionForm = FormGroup<{
  deviceId: FormControl<string | null>;
  power: FormControl<boolean | null>;
  brightness: FormControl<number | null>;
  color: FormControl<string | null>;
  position: FormControl<number | null>;
  cycle: FormControl<CycleAction | null>;
  program: FormControl<string | null>;
  target: FormControl<number | null>;
}>;

/**
 * Create (ROU-01) or edit (ROU-05) a routine, read as
 * "Quand… (trigger) si… (conditions, ROU-09) alors… (actions)".
 *
 * Triggers: manual, schedule (time + days, ROU-04) or sensor
 * threshold (ROU-07). Action fields follow what the chosen device can
 * do (power, brightness, color, position; EVO-03: start a program at
 * a set time, pause / stop a cycle, fridge temperature). The API checks everything
 * again and its 400 messages are shown as toasts.
 */
@Component({
  imports: [
    ButtonModule,
    DialogModule,
    InputNumberModule,
    InputTextModule,
    ReactiveFormsModule,
    SelectButtonModule,
    SelectModule,
    ToggleSwitchModule,
  ],
  selector: "app-routine-form-component",
  styleUrl: "./routine-form.component.css",
  templateUrl: "./routine-form.component.html",
})
export class RoutineFormComponent {
  //
  //   Interfaces
  //

  private readonly routinesService = inject(RoutinesService);
  private readonly toastService = inject(MessageService);

  readonly householdId = input.required<string>();
  readonly devices = input<Device[]>([]);
  readonly routine = input<Routine | null>(null);
  readonly visible = model(false);
  readonly saved = output<Routine>();

  //
  //   State
  //

  readonly isSaving = signal(false);
  readonly isEditMode = computed(() => this.routine() !== null);

  // Devices that can be acted on / sensors that have numeric values.
  readonly actionDevices = computed(() =>
    this.devices()
      .filter((device) =>
        ["Light", "Plug", "Shutter", "Fridge", "WashingMachine", "Dishwasher"].includes(device.model.type),
      )
      .map((device) => ({ label: device.name, value: device.id })),
  );
  readonly valueDevices = computed(() =>
    this.devices()
      .filter((device) => device.readings.length > 0)
      .map((device) => ({ label: device.name, value: device.id })),
  );

  readonly triggerTypes: Option<TriggerType>[] = [
    { label: "Manuel", value: "Manual" },
    { label: "Horaire", value: "Schedule" },
    { label: "Seuil de capteur", value: "SensorThreshold" },
  ];
  readonly dayOptions: Option<Day>[] = DaySchema.options.map((day) => ({ label: DAY_LABELS[day], value: day }));
  readonly thresholdOperators: Option<Operator>[] = [
    { label: OPERATOR_LABELS.Above, value: "Above" },
    { label: OPERATOR_LABELS.Below, value: "Below" },
  ];
  readonly conditionOperators: Option<Operator>[] = [
    ...this.thresholdOperators,
    { label: OPERATOR_LABELS.Equals, value: "Equals" },
  ];
  // EVO-03
  readonly cycleOptions: Option<CycleAction | null>[] = [
    { label: "Ne pas changer", value: null },
    ...(["Start", "Pause", "Resume", "Stop"] as const).map((value) => ({ label: CYCLE_ACTION_LABELS[value], value })),
  ];
  readonly hasCycle = hasCycle;

  public programOptions(deviceId: string | null): Option<string>[] {
    return (this.device(deviceId)?.model.programs ?? []).map((program) => ({
      label: `${program.name} (${program.minutes} min)`,
      value: program.name,
    }));
  }

  readonly powerOptions: Option<boolean | null>[] = [
    { label: "Ne pas changer", value: null },
    { label: "Allumer", value: true },
    { label: "Éteindre", value: false },
  ];

  //
  //   Forms
  //

  readonly form = new FormGroup({
    name: new FormControl("", {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/.*\S.*/), Validators.maxLength(100)],
    }),
    isEnabled: new FormControl(true, { nonNullable: true }),
    triggerType: new FormControl<TriggerType>("Manual", { nonNullable: true }),
    time: new FormControl<string | null>("07:00"),
    days: new FormControl<Day[]>([], { nonNullable: true }),
    triggerDeviceId: new FormControl<string | null>(null),
    triggerReadingKey: new FormControl<string | null>(null),
    triggerOperator: new FormControl<Operator | null>("Above"),
    triggerValue: new FormControl<number | null>(null),
    conditions: new FormArray<ConditionForm>([]),
    actions: new FormArray<ActionForm>([]),
  });

  //
  //   Constructors
  //

  constructor() {
    effect(() => {
      if (this.visible()) {
        untracked(() => this.prepare());
      }
    });
  }

  //
  //   Methods | template helpers
  //

  public device(deviceId: string | null): Device | undefined {
    return this.devices().find((device) => device.id === deviceId);
  }

  public readingOptions(deviceId: string | null): Option<string>[] {
    return (this.device(deviceId)?.readings ?? []).map((reading) => ({
      label: DEVICE_READING_LABELS[reading.key] ?? reading.key,
      value: reading.key,
    }));
  }

  public addCondition(type: "DeviceValue" | "TimeWindow"): void {
    this.form.controls.conditions.push(RoutineFormComponent.conditionGroup(type));
  }

  public removeCondition(index: number): void {
    this.form.controls.conditions.removeAt(index);
  }

  public addAction(): void {
    this.form.controls.actions.push(RoutineFormComponent.actionGroup());
  }

  public removeAction(index: number): void {
    this.form.controls.actions.removeAt(index);
  }

  //
  //   Methods | save
  //

  public save(): void {
    if (this.form.invalid || this.isSaving()) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const actions = value.actions.filter((action) => action.deviceId !== null);
    if (actions.length === 0) {
      this.showError(new ApiError("Routine incomplète", "Ajoutez au moins une action avec un appareil."));
      return;
    }

    const routine: SaveRoutine = {
      name: value.name.trim(),
      isEnabled: value.isEnabled,
      trigger: {
        type: value.triggerType,
        time: value.triggerType === "Schedule" ? value.time : null,
        days: value.triggerType === "Schedule" ? value.days : [],
        deviceId: value.triggerType === "SensorThreshold" ? value.triggerDeviceId : null,
        readingKey: value.triggerType === "SensorThreshold" ? value.triggerReadingKey : null,
        operator: value.triggerType === "SensorThreshold" ? value.triggerOperator : null,
        value: value.triggerType === "SensorThreshold" ? value.triggerValue : null,
      },
      conditions: value.conditions.map((condition) => ({
        ...condition,
        value: condition.value?.trim() || null,
      })),
      actions: actions.map((action) => ({
        deviceId: action.deviceId!,
        power: action.power,
        brightness: action.brightness,
        color: action.color ? action.color.toUpperCase() : null,
        position: action.position,
        cycle: action.cycle,
        program: action.cycle === "Start" ? action.program : null,
        target: action.target,
      })),
    };

    const editMode = this.isEditMode();
    this.isSaving.set(true);
    this.routinesService.saveRoutine(this.householdId(), this.routine()?.id ?? null, routine).subscribe({
      next: (savedRoutine) => {
        this.isSaving.set(false);
        this.visible.set(false);
        this.saved.emit(savedRoutine);
        this.toastService.add({
          severity: "success",
          summary: editMode ? "Routine modifiée" : "Routine créée",
          detail: `« ${savedRoutine.name} » a été enregistrée.`,
          life: 5000,
        });
      },
      error: (error: ApiError) => {
        this.isSaving.set(false);
        this.showError(error);
      },
    });
  }

  //
  //   Helpers
  //

  private prepare(): void {
    const routine = this.routine();
    const trigger = routine?.trigger;

    this.form.reset({
      name: routine?.name ?? "",
      isEnabled: routine?.isEnabled ?? true,
      triggerType: trigger?.type ?? "Manual",
      time: trigger?.time ?? "07:00",
      days: trigger?.days ?? [],
      triggerDeviceId: trigger?.deviceId ?? null,
      triggerReadingKey: trigger?.readingKey ?? null,
      triggerOperator: trigger?.operator ?? "Above",
      triggerValue: trigger?.value ?? null,
    });

    const conditions = this.form.controls.conditions;
    conditions.clear();
    for (const condition of routine?.conditions ?? []) {
      const group = RoutineFormComponent.conditionGroup(condition.type);
      group.patchValue(condition);
      conditions.push(group);
    }

    const actions = this.form.controls.actions;
    actions.clear();
    for (const action of routine?.actions ?? [{ deviceId: null }]) {
      const group = RoutineFormComponent.actionGroup();
      group.patchValue(action);
      actions.push(group);
    }
  }

  private showError(error: ApiError): void {
    this.toastService.add({ severity: "error", summary: error.title, detail: error.detail, life: 10000 });
  }

  private static conditionGroup(type: "DeviceValue" | "TimeWindow"): ConditionForm {
    return new FormGroup({
      type: new FormControl(type, { nonNullable: true }),
      deviceId: new FormControl<string | null>(null),
      readingKey: new FormControl<string | null>(null),
      operator: new FormControl<Operator | null>(type === "DeviceValue" ? "Above" : null),
      value: new FormControl<string | null>(null, Validators.maxLength(64)),
      from: new FormControl<string | null>(type === "TimeWindow" ? "22:00" : null),
      to: new FormControl<string | null>(type === "TimeWindow" ? "06:00" : null),
    });
  }

  private static actionGroup(): ActionForm {
    return new FormGroup({
      deviceId: new FormControl<string | null>(null),
      power: new FormControl<boolean | null>(null),
      brightness: new FormControl<number | null>(null, [Validators.min(0), Validators.max(100)]),
      color: new FormControl<string | null>(null, Validators.pattern(/^#[0-9A-Fa-f]{6}$/)),
      position: new FormControl<number | null>(null, [Validators.min(0), Validators.max(100)]),
      cycle: new FormControl<CycleAction | null>(null),
      program: new FormControl<string | null>(null),
      target: new FormControl<number | null>(null, [Validators.min(1), Validators.max(8)]),
    });
  }
}
