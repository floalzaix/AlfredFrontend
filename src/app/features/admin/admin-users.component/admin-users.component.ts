import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { debounceTime } from 'rxjs';
import { ApiError } from '../../../core/models/error';
import { AdminNavComponent } from '../admin-nav.component/admin-nav.component';
import { AdminUser } from '../admin.dto';
import { AdminService } from '../admin.service';

/**
 * SUP-03: suspend or reactivate an account. A suspended account cannot
 * log in and its sessions end at once. Platform admins cannot be
 * suspended (the API answers 409).
 */
@Component({
  imports: [
    AdminNavComponent,
    ButtonModule,
    DatePipe,
    DialogModule,
    InputTextModule,
    ReactiveFormsModule,
    TableModule,
    TagModule,
    TextareaModule,
    ToastModule,
  ],
  selector: 'app-admin-users-component',
  styleUrl: '../admin-page.css',
  templateUrl: './admin-users.component.html',
})
export class AdminUsersComponent implements OnInit {
  //
  //   Interfaces
  //

  private readonly adminService = inject(AdminService);
  private readonly toastService = inject(MessageService);

  //
  //   State
  //

  readonly users = signal<AdminUser[]>([]);
  readonly isLoading = signal(false);
  readonly busyUserId = signal<string | null>(null);
  readonly suspending = signal<AdminUser | null>(null);

  readonly search = new FormControl('', { nonNullable: true });
  readonly reason = new FormControl('', { nonNullable: true, validators: [Validators.maxLength(500)] });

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
    this.adminService.getUsers(this.search.value).subscribe({
      next: (users) => {
        this.users.set(users);
        this.isLoading.set(false);
      },
      error: (error: ApiError) => {
        this.isLoading.set(false);
        this.showError(error);
      },
    });
  }

  public askSuspend(user: AdminUser): void {
    this.reason.reset('');
    this.suspending.set(user);
  }

  public confirmSuspend(): void {
    const user = this.suspending();
    if (!user || this.reason.invalid) {
      return;
    }
    this.setStatus(user, true, this.reason.value.trim() || null);
  }

  public reactivate(user: AdminUser): void {
    this.setStatus(user, false, null);
  }

  private setStatus(user: AdminUser, isSuspended: boolean, reason: string | null): void {
    this.busyUserId.set(user.id);
    this.adminService.setSuspension(user.id, isSuspended, reason).subscribe({
      next: (updated) => {
        this.busyUserId.set(null);
        this.suspending.set(null);
        this.users.update((users) => users.map((item) => (item.id === updated.id ? updated : item)));
        this.toastService.add({
          severity: isSuspended ? 'warn' : 'success',
          summary: isSuspended ? 'Compte suspendu' : 'Compte réactivé',
          detail: isSuspended
            ? `« ${updated.username} » est déconnecté et ne peut plus se connecter.`
            : `« ${updated.username} » peut de nouveau se connecter.`,
          life: 6000,
        });
      },
      error: (error: ApiError) => {
        this.busyUserId.set(null);
        this.showError(error);
      },
    });
  }

  private showError(error: ApiError): void {
    this.toastService.add({ severity: 'error', summary: error.title, detail: error.detail, life: 10000 });
  }
}
