import { Component, inject, OnInit, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { MessageService } from "primeng/api";
import { ToastModule } from "primeng/toast";
import { Tooltip } from "primeng/tooltip";
import { ApiError } from "../../../core/models/error";
import { User } from "../../../core/models/user";
import { LogoutButtonComponent } from "../../../shared/components/logout-button/logout-button.component";
import { AuthService } from "../../auth/auth.service";
import { DeleteAccountComponent } from "../delete-account.component/delete-account.component";
import { PasswordFormComponent } from "../password-form.component/password-form.component";
import { UsernameFormComponent } from "../username-form.component/username-form.component";
import { ExportDataComponent } from "../export-data.component/export-data.component";

/**
 * Profile screen: username (AUTH-05), password (AUTH-06),
 * logout and account deletion (AUTH-07). The current user
 * comes from AuthService.getUser() only.
 */
@Component({
  imports: [
    ExportDataComponent,
    DeleteAccountComponent,
    LogoutButtonComponent,
    PasswordFormComponent,
    RouterLink,
    ToastModule,
    Tooltip,
    UsernameFormComponent,
  ],
  selector: "app-profile-component",
  styleUrl: "./profile.component.css",
  templateUrl: "./profile.component.html",
})
export class ProfileComponent implements OnInit {
  //
  //   Interfaces
  //

  private readonly authService = inject(AuthService);
  private readonly toastService = inject(MessageService);

  //
  //   State
  //

  readonly user = signal<User | null>(null);
  readonly isLoading = signal(true);

  //
  //   Methods
  //

  ngOnInit(): void {
    this.authService.getUser().subscribe({
      next: (user) => {
        this.user.set(user);
        this.isLoading.set(false);
      },
      error: (error: ApiError) => {
        this.isLoading.set(false);
        this.toastService.add({
          severity: "error",
          summary: error.title,
          detail: error.detail,
          life: 10000,
        });
      },
    });
  }

  public onUserUpdated(user: User): void {
    this.user.set(user);
  }
}
