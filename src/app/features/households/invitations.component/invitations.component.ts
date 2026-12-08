import { Component, inject, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { finalize } from "rxjs";
import { MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { FloatLabelModule } from "primeng/floatlabel";
import { InputTextModule } from "primeng/inputtext";
import { ToastModule } from "primeng/toast";
import { ApiError } from "../../../core/models/error";
import { InvitationsService } from "../invitations.service";

@Component({
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    FloatLabelModule,
    InputTextModule,
    ToastModule,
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

  //
  // State
  //

  readonly joining = signal(false);
  readonly generating = signal(false);
  readonly generatedCode = signal("");
  readonly joined = signal(false);
  readonly replacingCode = signal(false);

  //
  // Forms
  //

  readonly invitationCode = new FormControl("", {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(/^[a-z2-9]{16}$/i)],
  });

  readonly householdId = new FormControl("", {
    nonNullable: true,
    validators: [
      Validators.required,
      Validators.pattern(/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i),
    ],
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
        next: () => {
          this.invitationCode.reset();
          this.joined.set(true);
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

  public generate(): void {
    if (this.householdId.invalid || this.generating()) {
      this.householdId.markAsTouched();
      return;
    }

    this.generating.set(true);
    this.generatedCode.set("");

    this.invitationsService
      .generateInvitationCode(this.householdId.value)
      .pipe(finalize(() => this.generating.set(false)))
      .subscribe({
        next: (code) => {
          this.generatedCode.set(code);
          this.toastService.add({
            severity: "success",
            summary: "Code généré",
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

  public regenerate(): void {
    if (this.householdId.invalid || this.replacingCode()) {
      this.householdId.markAsTouched();
      return;
    }

    this.replacingCode.set(true);
    this.invitationsService
      .regenerateInvitationCode(this.householdId.value)
      .pipe(finalize(() => this.replacingCode.set(false)))
      .subscribe({
        next: (code) => {
          this.generatedCode.set(code);
          this.toastService.add({
            severity: "success",
            summary: "Code régénéré",
            detail: "L'ancien code ne fonctionne plus.",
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

  public revoke(): void {
    if (this.householdId.invalid || this.replacingCode()) {
      this.householdId.markAsTouched();
      return;
    }

    this.replacingCode.set(true);
    this.invitationsService
      .revokeInvitationCode(this.householdId.value)
      .pipe(finalize(() => this.replacingCode.set(false)))
      .subscribe({
        next: () => {
          this.generatedCode.set("");
          this.toastService.add({
            severity: "success",
            summary: "Code révoqué",
            detail: "Plus aucun code n'est actif pour ce foyer.",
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
