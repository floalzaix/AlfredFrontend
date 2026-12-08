import { Component, inject, signal } from "@angular/core";
import { Router } from "@angular/router";
import { MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { finalize } from "rxjs";
import { AuthService } from "../../../features/auth/auth.service";

/**
 * Revokes the session and sends the user back to /auth.
 */
@Component({
  imports: [ButtonModule],
  selector: "app-logout-button",
  templateUrl: "./logout-button.component.html",
})
export class LogoutButtonComponent {
  //
  // Fields
  //

  private readonly authService = inject(AuthService);
  private readonly toastService = inject(MessageService);
  private readonly router = inject(Router);

  //
  // State
  //

  readonly isLoggingOut = signal(false);

  //
  // Methods
  //

  public logout(): void {
    if (this.isLoggingOut()) {
      return;
    }

    this.isLoggingOut.set(true);
    this.authService
      .logout()
      .pipe(finalize(() => this.isLoggingOut.set(false)))
      .subscribe({
        next: () => {
          void this.router.navigate(["/auth"]).then(() =>
            this.toastService.add({
              severity: "success",
              summary: "Déconnexion",
              detail: "Vous êtes bien déconnecté.",
              life: 4000,
            }),
          );
        },
      });
  }
}
