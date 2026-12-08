import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ApiError } from '../../../core/models/error';
import { DevicesService } from '../devices.service';
import {
  ManagedCatalogEntry,
  DeviceType,
  DeviceProtocol,
  DeviceTypeSchema,
  DeviceProtocolSchema,
  DEVICE_TYPE_LABELS,
  DEVICE_PROTOCOL_LABELS,
} from '../device.dto';

import { AdminNavComponent } from '../../admin/admin-nav.component/admin-nav.component';

@Component({
  selector: 'app-device-catalog-component',
  imports: [
    AdminNavComponent,
    ReactiveFormsModule,
    ButtonModule,
    ConfirmDialogModule,
    DialogModule,
    InputTextModule,
    SelectModule,
    TableModule,
    TagModule,
    ToastModule,
    ToggleSwitchModule,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './device-catalog.component.html',
  styleUrl: './device-catalog.component.css',
})
export class DeviceCatalogComponent implements OnInit {
  //
  //   Interfaces
  //

  private readonly service = inject(DevicesService);
  private readonly toast = inject(MessageService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly destroyRef = inject(DestroyRef);

  //
  //   State
  //

  readonly entries = signal<ManagedCatalogEntry[]>([]);
  readonly isLoading = signal(false);
  readonly hasLoadError = signal(false);
  readonly isSaving = signal(false);
  readonly changingStatusId = signal<string | null>(null);
  readonly isFormVisible = signal(false);
  readonly editedEntry = signal<ManagedCatalogEntry | null>(null);
  readonly typeLabels = DEVICE_TYPE_LABELS;
  readonly protocolLabels = DEVICE_PROTOCOL_LABELS;
  readonly types = DeviceTypeSchema.options.map((value) => ({
    value,
    label: DEVICE_TYPE_LABELS[value],
  }));
  readonly protocols = DeviceProtocolSchema.options.map((value) => ({
    value,
    label: DEVICE_PROTOCOL_LABELS[value],
  }));

  //
  //   Forms
  //

  readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/.*\S.*/), Validators.maxLength(100)],
    }),
    manufacturer: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/.*\S.*/), Validators.maxLength(100)],
    }),
    type: new FormControl<DeviceType | null>(null, Validators.required),
    protocol: new FormControl<DeviceProtocol | null>(null, Validators.required),
    supportsColor: new FormControl(false, { nonNullable: true }),
  });

  //
  //   Methods
  //

  ngOnInit(): void {
    this.load();
  }

  public load(): void {
    if (this.isLoading()) return;
    this.isLoading.set(true);
    this.hasLoadError.set(false);
    this.service
      .getManagedCatalog()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (entries) => {
          this.entries.set(entries);
          this.isLoading.set(false);
        },
        error: (error: ApiError) => {
          this.isLoading.set(false);
          this.hasLoadError.set(true);
          this.showError(error);
        },
      });
  }

  public openForm(entry: ManagedCatalogEntry | null = null): void {
    if (this.changingStatusId() !== null || this.isSaving()) return;
    this.editedEntry.set(entry);
    this.form.reset({
      name: entry?.name ?? '',
      manufacturer: entry?.manufacturer ?? '',
      type: entry?.type ?? null,
      protocol: entry?.protocol ?? null,
      supportsColor: entry?.supportsColor ?? false,
    });
    this.isFormVisible.set(true);
  }

  public save(): void {
    this.form.markAllAsTouched();
    const { name, manufacturer, type, protocol, supportsColor } = this.form.getRawValue();
    if (this.form.invalid || !type || !protocol || this.isSaving()) return;
    const editing = this.editedEntry() !== null;
    this.isSaving.set(true);
    this.service
      .saveCatalogEntry(this.editedEntry()?.id ?? null, {
        name,
        manufacturer,
        type,
        protocol,
        supportsColor: type === 'Light' && supportsColor,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (entry) => {
          this.replaceEntry(entry);
          this.isSaving.set(false);
          this.isFormVisible.set(false);
          this.toast.add({
            severity: 'success',
            summary: editing ? 'Entrée modifiée' : 'Entrée ajoutée',
            detail: `« ${entry.name} » a été enregistré dans le catalogue.`,
            life: 5000,
          });
        },
        error: (error: ApiError) => {
          this.isSaving.set(false);
          this.showError(error);
        },
      });
  }

  public confirmStatusChange(entry: ManagedCatalogEntry): void {
    if (this.changingStatusId() !== null || this.isSaving()) return;
    this.confirmation.confirm({
      header: entry.isActive ? 'Désactiver cette entrée ?' : 'Réactiver cette entrée ?',
      message: entry.isActive
        ? `« ${entry.name} » ne sera plus proposé pour de nouvelles connexions. Les appareils déjà connectés seront conservés.`
        : `« ${entry.name} » sera de nouveau proposé aux administrateurs de foyer.`,
      acceptLabel: entry.isActive ? 'Désactiver' : 'Réactiver',
      rejectLabel: 'Annuler',
      accept: () => this.changeStatus(entry),
    });
  }

  // PrimeNG table templates expose an untyped row context.
  public asEntry(entry: ManagedCatalogEntry): ManagedCatalogEntry {
    return entry;
  }

  private changeStatus(entry: ManagedCatalogEntry): void {
    if (this.changingStatusId() !== null) return;
    this.changingStatusId.set(entry.id);
    this.service
      .setCatalogEntryStatus(entry.id, !entry.isActive)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          this.replaceEntry(updated);
          this.changingStatusId.set(null);
          this.toast.add({
            severity: 'success',
            summary: updated.isActive ? 'Entrée réactivée' : 'Entrée désactivée',
            detail: `Le statut de « ${updated.name} » a été mis à jour.`,
            life: 5000,
          });
        },
        error: (error: ApiError) => {
          this.changingStatusId.set(null);
          this.showError(error);
        },
      });
  }

  private replaceEntry(entry: ManagedCatalogEntry): void {
    this.entries.update((entries) =>
      [...entries.filter((item) => item.id !== entry.id), entry].sort((a, b) =>
        a.name.localeCompare(b.name, 'fr'),
      ),
    );
  }

  private showError(error: ApiError): void {
    this.toast.add({ severity: 'error', summary: error.title, detail: error.detail, life: 10000 });
  }
}
