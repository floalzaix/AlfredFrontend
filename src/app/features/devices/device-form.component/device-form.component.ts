import {
  Component,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { ListboxModule } from 'primeng/listbox';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { ApiError } from '../../../core/models/error';
import { RoomSummary } from '../../rooms/room.dto';
import {
  CompatibleDevice,
  DEVICE_PROTOCOL_LABELS,
  DEVICE_TYPE_ICONS,
  DEVICE_TYPE_LABELS,
  Device,
} from '../device.dto';
import { DevicesService } from '../devices.service';

/**
 * Dialog to connect a device (APP-01 + APP-02) or edit one (APP-05).
 *
 * - device() null: connect mode. The catalog of compatible devices
 *   is listed with type and protocol; the admin picks one.
 * - device() set: edit mode (name, description, room).
 */
@Component({
  imports: [
    ButtonModule,
    DialogModule,
    FloatLabelModule,
    InputTextModule,
    ListboxModule,
    ReactiveFormsModule,
    SelectModule,
    TagModule,
    TextareaModule,
  ],
  selector: 'app-device-form-component',
  styleUrl: './device-form.component.css',
  templateUrl: './device-form.component.html',
})
export class DeviceFormComponent {
  //
  //   Interfaces
  //

  private readonly devicesService = inject(DevicesService);
  private readonly toastService = inject(MessageService);

  readonly householdId = input.required<string>();
  readonly rooms = input<RoomSummary[]>([]);
  readonly device = input<Device | null>(null);
  readonly visible = model(false);
  readonly saved = output<Device>();

  //
  //   State
  //

  readonly catalog = signal<CompatibleDevice[]>([]);
  readonly isCatalogLoading = signal(false);
  readonly isSaving = signal(false);
  readonly isEditMode = computed(() => this.device() !== null);
  readonly roomOptions = computed(() =>
    this.rooms().map((room) => ({ label: room.name, value: room.id })),
  );

  readonly typeLabels = DEVICE_TYPE_LABELS;
  readonly typeIcons = DEVICE_TYPE_ICONS;
  readonly protocolLabels = DEVICE_PROTOCOL_LABELS;

  //
  //   Forms
  //

  readonly form = new FormGroup({
    compatibleDeviceId: new FormControl<string | null>(null),
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/.*\S.*/), Validators.maxLength(100)],
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(500)],
    }),
    roomId: new FormControl<string | null>(null),
  });

  //
  //   Constructors
  //

  constructor() {
    // Reset the form each time the dialog opens.
    effect(() => {
      if (this.visible()) {
        untracked(() => this.prepare());
      }
    });

    // Prefill the name with the catalog name while the user has not typed one.
    let previousModelName = '';
    this.form.controls.compatibleDeviceId.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((id) => {
        const selected = this.catalog().find((entry) => entry.id === id);
        const name = this.form.controls.name;
        if (selected && (name.value.trim() === '' || name.value === previousModelName)) {
          name.setValue(selected.name);
        }
        previousModelName = selected?.name ?? '';
      });
  }

  //
  //   Methods
  //

  public save(): void {
    const editMode = this.isEditMode();
    const { compatibleDeviceId, name, description, roomId } = this.form.getRawValue();

    if (this.form.invalid || (!editMode && !compatibleDeviceId) || this.isSaving()) {
      this.form.markAllAsTouched();
      return;
    }

    const body = {
      name: name.trim(),
      description: description.trim() === '' ? null : description.trim(),
      roomId,
    };
    const device = this.device();
    const request: Observable<Device> = device
      ? this.devicesService.updateDevice(this.householdId(), device.id, body)
      : this.devicesService.connectDevice(this.householdId(), {
          ...body,
          compatibleDeviceId: compatibleDeviceId!,
        });

    this.isSaving.set(true);
    request.subscribe({
      next: (savedDevice) => {
        this.isSaving.set(false);
        this.visible.set(false);
        this.saved.emit(savedDevice);
        this.toastService.add({
          severity: 'success',
          summary: editMode ? 'Appareil modifié' : 'Appareil connecté',
          detail: editMode
            ? `« ${savedDevice.name} » a été mis à jour.`
            : `« ${savedDevice.name} » est connecté au foyer.`,
          life: 5000,
        });
      },
      error: (error: ApiError) => {
        this.isSaving.set(false);
        this.toastService.add({
          severity: 'error',
          summary: error.title,
          detail: error.detail,
          life: 10000,
        });
      },
    });
  }

  // The listbox item template is untyped; this restores the type.
  public asCatalogEntry(option: CompatibleDevice): CompatibleDevice {
    return option;
  }

  private prepare(): void {
    const device = this.device();

    this.form.reset({
      compatibleDeviceId: null,
      name: device?.name ?? '',
      description: device?.description ?? '',
      roomId: device?.roomId ?? null,
    });

    // Refresh on every opening: catalog entries can be disabled or added meanwhile.
    if (!device) {
      this.loadCatalog();
    }
  }

  // APP-01: only active catalog entries are returned by the API.
  private loadCatalog(): void {
    this.isCatalogLoading.set(true);
    this.devicesService.getCatalog().subscribe({
      next: (catalog) => {
        this.catalog.set(catalog);
        this.isCatalogLoading.set(false);
      },
      error: (error: ApiError) => {
        this.isCatalogLoading.set(false);
        this.toastService.add({
          severity: 'error',
          summary: error.title,
          detail: error.detail,
          life: 10000,
        });
      },
    });
  }
}
