import { Component, inject, output, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { finalize } from "rxjs";
import { MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { FloatLabelModule } from "primeng/floatlabel";
import { InputTextModule } from "primeng/inputtext";
import { ApiError } from "../../../core/models/error";
import { InvitationsService } from "../invitations.service";

/**
 * Home-page join form: enter a shared invitation code.
 * Code generation lives on the household detail (admin).
 */
@Component({
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    FloatLabelModule,
    InputTextModule,
  ],
  selector: "app-household-invitations-component",
  styleUrl: "./invitations.component.css",
  templateUrl: "./invitations.component.html",
})
export class HouseholdInvitationsComponent {
  //
  // Fields
  //

  private readonly invitationsService = inject(InvitationsService);
  private readonly toastService = inject(MessageService);

  readonly householdJoined = output<string>();

  //
  // State
  //

  readonly joining = signal(false);
  readonly joined = signal(false);

  //
  // Forms
  //

  readonly invitationCode = new FormControl("", {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(/^[a-z2-9]{16}$/i)],
  });

  //
  // Methods
  //

  public join(): void {
    if (this.invitationCode.invalid || this.joining()) {
      this.invitationCode.markAsTouched();
      return;
    }

    this.joining.set(true);
    this.joined.set(false);

    this.invitationsService
      .joinByInvitationCode(this.invitationCode.value)
      .pipe(finalize(() => this.joining.set(false)))
      .subscribe({
        next: (response) => {
          this.invitationCode.reset();
          this.joined.set(true);
          this.householdJoined.emit(response.householdId);
          this.toastService.add({
            severity: "success",
            summary: "Foyer rejoint",
            detail: "Vous avez rejoint le foyer avec succès.",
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
}
