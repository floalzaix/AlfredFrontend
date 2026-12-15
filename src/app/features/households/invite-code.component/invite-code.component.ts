import { Component, inject, input, signal } from "@angular/core";
import { finalize } from "rxjs";
import { MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { Tooltip } from "primeng/tooltip";
import { ApiError } from "../../../core/models/error";
import { InvitationsService } from "../invitations.service";

/**
 * Admin-only panel: obtain a shareable invitation code for the
 * current household (no UUID to type).
 */
@Component({
  imports: [ButtonModule, Tooltip],
  selector: "app-household-invite-code-component",
  styleUrl: "./invite-code.component.css",
  templateUrl: "./invite-code.component.html",
})
export class HouseholdInviteCodeComponent {
  //
  // Fields
  //

  private readonly invitationsService = inject(InvitationsService);
  private readonly toastService = inject(MessageService);

  readonly householdId = input.required<string>();

  //
  // State
  //

  readonly loading = signal(false);
  readonly code = signal("");

  //
  // Methods
  //

  public generate(): void {
    if (this.loading()) {
      return;
    }

    this.loading.set(true);
    this.invitationsService
      .generateInvitationCode(this.householdId())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (invitationCode) => {
          this.code.set(invitationCode);
          this.toastService.add({
            severity: "success",
            summary: "Code prêt",
            detail: "Partagez ce code avec la personne à inviter.",
            life: 5000,
          });
        },
        error: (error: ApiError) => {
          this.toastService.add({
            severity: "error",
            summary: error.title,
            detail: error.detail,
            life: 10000,
          });
        },
      });
  }

  public async copyCode(): Promise<void> {
    const invitationCode = this.code();
    if (!invitationCode) {
      return;
    }

    try {
      await navigator.clipboard.writeText(invitationCode);
      this.toastService.add({
        severity: "success",
        summary: "Code copié",
        detail: "Collez-le dans un message pour l'envoyer.",
        life: 4000,
      });
    } catch {
      this.toastService.add({
        severity: "warn",
        summary: "Copie impossible",
        detail: "Sélectionnez le code manuellement.",
        life: 6000,
      });
    }
  }
}
