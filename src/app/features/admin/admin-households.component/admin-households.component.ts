import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { debounceTime } from 'rxjs';
import { ApiError } from '../../../core/models/error';
import { DeviceCardComponent } from '../../devices/device-card.component/device-card.component';
import { AdminNavComponent } from '../admin-nav.component/admin-nav.component';
import { AdminHousehold, AdminHouseholdDetail } from '../admin.dto';
import { AdminService } from '../admin.service';

/**
 * SUP-02: every household and the state of its devices, read-only.
 * Device cards are shown without their controls: no action from here.
 */
@Component({
  imports: [
    AdminNavComponent,
    ButtonModule,
    DatePipe,
    DeviceCardComponent,
    DialogModule,
    InputTextModule,
    ReactiveFormsModule,
    TableModule,
    TagModule,
    ToastModule,
  ],
  selector: 'app-admin-households-component',
  styleUrl: '../admin-page.css',
  templateUrl: './admin-households.component.html',
})
export class AdminHouseholdsComponent implements OnInit {
  //
  //   Interfaces
  //

  private readonly adminService = inject(AdminService);
  private readonly toastService = inject(MessageService);

  //
  //   State
  //

  readonly households = signal<AdminHousehold[]>([]);
  readonly isLoading = signal(false);
  readonly detail = signal<AdminHouseholdDetail | null>(null);
  readonly isDetailVisible = signal(false);
  readonly loadingDetailId = signal<string | null>(null);

  readonly search = new FormControl('', { nonNullable: true });

  //
  //   Constructors
  //

  constructor() {
    this.search.valueChanges.pipe(debounceTime(300), takeUntilDestroyed()).subscribe(() => this.load());
  }

  //
  //   Methods
  //

  ngOnInit(): void {
    this.load();
  }

  public load(): void {
    this.isLoading.set(true);
    this.adminService.getHouseholds(this.search.value).subscribe({
      next: (households) => {
        this.households.set(households);
        this.isLoading.set(false);
      },
      error: (error: ApiError) => {
        this.isLoading.set(false);
        this.showError(error);
      },
    });
  }

  public open(household: AdminHousehold): void {
    this.loadingDetailId.set(household.id);
    this.adminService.getHousehold(household.id).subscribe({
      next: (detail) => {
        this.loadingDetailId.set(null);
        this.detail.set(detail);
        this.isDetailVisible.set(true);
      },
      error: (error: ApiError) => {
        this.loadingDetailId.set(null);
        this.showError(error);
      },
    });
  }

  private showError(error: ApiError): void {
    this.toastService.add({ severity: 'error', summary: error.title, detail: error.detail, life: 10000 });
  }
}
