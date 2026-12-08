import { Component, inject, signal } from "@angular/core";
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from "@angular/forms";
import { MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { FloatLabelModule } from "primeng/floatlabel";
import { InputTextModule } from "primeng/inputtext";
import { ApiError } from "../../../core/models/error";
import { PASSWORD_PATTERN } from "../account.dto";
import { AccountService } from "../account.service";

/**
 * AUTH-06: change the password from the profile.
 *
 * The current password is required; the API revokes every other
 * session, this one stays logged in.
 */
@Component({
  imports: [ButtonModule, FloatLabelModule, InputTextModule, ReactiveFormsModule],
  selector: "app-password-form-component",
  styleUrl: "../account-section.css",
  templateUrl: "./password-form.component.html",
})
export class PasswordFormComponent {
  //
  //   Interfaces
  //

  private readonly accountService = inject(AccountService);
  private readonly toastService = inject(MessageService);

  //
  //   State
  //

  readonly isSaving = signal(false);

  //
  //   Forms
  //

  readonly form = new FormGroup(
    {
      currentPassword: new FormControl("", { nonNullable: true, validators: [Validators.required] }),
      newPassword: new FormControl("", {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(PASSWORD_PATTERN)],
      }),
      confirmPassword: new FormControl("", { nonNullable: true, validators: [Validators.required] }),
    },
    { validators: PasswordFormComponent.passwordsMatch },
  );

  //
  //   Methods
  //

  public save(): void {
    if (this.form.invalid || this.isSaving()) {
      this.form.markAllAsTouched();
      return;
    }

    const { currentPassword, newPassword } = this.form.getRawValue();

    this.isSaving.set(true);
    this.accountService.changePassword({ currentPassword, newPassword }).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.form.reset();
        this.toastService.add({
          severity: "success",
          summary: "Mot de passe modifié",
          detail: "Vos autres sessions ont été déconnectées.",
          life: 6000,
        });
      },
      error: (error: ApiError) => {
        this.isSaving.set(false);
        this.toastService.add({
          severity: "error",
          summary: error.title,
          detail: error.detail,
          life: 10000,
        });
      },
    });
  }

  //
  //   Static functions
  //

  private static passwordsMatch(group: AbstractControl): ValidationErrors | null {
    const newPassword = group.get("newPassword")?.value;
    const confirmPassword = group.get("confirmPassword")?.value;

    return confirmPassword && newPassword !== confirmPassword ? { passwordMismatch: true } : null;
  }
}
