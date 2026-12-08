import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ApiError } from '../../../core/models/error';
import { AdminNavComponent } from '../admin-nav.component/admin-nav.component';
import {
  LOG_LEVEL_LABELS,
  LOG_TYPE_LABELS,
  LogLevel,
  LogLevelSchema,
  LogType,
  LogTypeSchema,
  SupervisionLog,
} from '../admin.dto';
import { AdminService } from '../admin.service';

/**
 * SUP-04: supervision logs, filterable by date and type (and level).
 * Dates are typed in local time and sent as UTC.
 */
@Component({
  imports: [
    AdminNavComponent,
    ButtonModule,
    DatePipe,
    InputTextModule,
    ReactiveFormsModule,
    SelectModule,
    TableModule,
    TagModule,
    ToastModule,
  ],
  selector: 'app-admin-logs-component',
  styleUrl: '../admin-page.css',
  templateUrl: './admin-logs.component.html',
})
export class AdminLogsComponent implements OnInit {
  //
  //   Interfaces
  //

  private readonly adminService = inject(AdminService);
  private readonly toastService = inject(MessageService);

  //
  //   State
  //

  readonly logs = signal<SupervisionLog[]>([]);
  readonly isLoading = signal(false);

  readonly typeOptions = LogTypeSchema.options.map((value) => ({ label: LOG_TYPE_LABELS[value], value }));
  readonly levelOptions = LogLevelSchema.options.map((value) => ({ label: LOG_LEVEL_LABELS[value], value }));

  //
  //   Forms
  //

  // Default window: the last 24 hours.
  readonly filters = new FormGroup({
    from: new FormControl<string>(AdminLogsComponent.toLocalInput(new Date(Date.now() - 24 * 3600 * 1000))),
    to: new FormControl<string>(''),
    type: new FormControl<LogType | null>(null),
    level: new FormControl<LogLevel | null>(null),
  });

  //
  //   Methods
  //

  ngOnInit(): void {
    this.load();
  }

  public load(): void {
    const value = this.filters.getRawValue();
    this.isLoading.set(true);
    this.adminService
      .getLogs({
        from: value.from ? new Date(value.from) : null,
        to: value.to ? new Date(value.to) : null,
        type: value.type,
        level: value.level,
      })
      .subscribe({
        next: (logs) => {
          this.logs.set(logs);
          this.isLoading.set(false);
        },
        error: (error: ApiError) => {
          this.isLoading.set(false);
          this.toastService.add({ severity: 'error', summary: error.title, detail: error.detail, life: 10000 });
        },
      });
  }

  public reset(): void {
    this.filters.reset({
      from: AdminLogsComponent.toLocalInput(new Date(Date.now() - 24 * 3600 * 1000)),
      to: '',
      type: null,
      level: null,
    });
    this.load();
  }

  // Table row templates are untyped: these keep the label lookup typed.
  public typeLabel(log: SupervisionLog): string {
    return LOG_TYPE_LABELS[log.type];
  }

  public levelLabel(log: SupervisionLog): string {
    return LOG_LEVEL_LABELS[log.level];
  }

  public severity(level: LogLevel): 'info' | 'warn' | 'danger' {
    return level === 'Error' ? 'danger' : level === 'Warning' ? 'warn' : 'info';
  }

  // "2026-12-08T09:30" for <input type="datetime-local">.
  private static toLocalInput(date: Date): string {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
  }
}
