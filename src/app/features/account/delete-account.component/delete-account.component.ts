import { Component, inject, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { DialogModule } from "primeng/dialog";
import { FloatLabelModule } from "primeng/floatlabel";
import { InputTextModule } from "primeng/inputtext";
import { ApiError } from "../../../core/models/error";
import { AccountService } from "../account.service";

/**
 * AUTH-07: delete the account.
 *
 * Confirmed in a dialog with the password. When the user is the
 * last admin of a household, the API answers 409 with the household
 * names; the message is shown in the dialog so it stays readable.
 */
@Component({
  imports: [ButtonModule, DialogModule, FloatLabelModule, InputTextModule, ReactiveFormsModule],
  selector: "app-delete-account-component",
  styleUrl: "../account-section.css",
  templateUrl: "./delete-account.component.html",
})
export class DeleteAccountComponent {
  //
  //   Interfaces
  //

  private readonly accountService = inject(AccountService);
  private readonly toastService = inject(MessageService);
  private readonly router = inject(Router);

  //
  //   State
  //

  readonly isDialogVisible = signal(false);
  readonly isDeleting = signal(false);
  readonly blockingError = signal<string | null>(null);

  //
  //   Forms
  //

  readonly password = new FormControl("", { nonNullable: true, validators: [Validators.required] });

  //
  //   Methods
  //

  public openDialog(): void {
    this.password.reset("");
    this.blockingError.set(null);
    this.isDialogVisible.set(true);
  }

  public closeDialog(): void {
    this.isDialogVisible.set(false);
  }

  public deleteAccount(): void {
    if (this.password.invalid || this.isDeleting()) {
      this.password.markAsTouched();
      return;
    }

    this.isDeleting.set(true);
    this.blockingError.set(null);
    this.accountService.deleteAccount({ password: this.password.value }).subscribe({
      next: () => {
        this.isDeleting.set(false);
        this.isDialogVisible.set(false);
        // Toast once on the auth page, whose p-toast is then listening.
        void this.router.navigate(["/auth"]).then(() =>
          this.toastService.add({
            severity: "success",
            summary: "Compte supprimé",
            detail: "Votre compte et vos données personnelles ont été supprimés.",
            life: 6000,
          }),
        );
      },
      error: (error: ApiError) => {
        this.isDeleting.set(false);
        this.blockingError.set(error.detail);
      },
    });
  }
}
