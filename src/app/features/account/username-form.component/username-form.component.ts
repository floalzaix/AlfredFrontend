import { Component, effect, inject, input, output, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { FloatLabelModule } from "primeng/floatlabel";
import { InputTextModule } from "primeng/inputtext";
import { ApiError } from "../../../core/models/error";
import { User } from "../../../core/models/user";
import { USERNAME_MAX_LENGTH, USERNAME_MIN_LENGTH } from "../account.dto";
import { AccountService } from "../account.service";

/**
 * AUTH-05: change the username shown to the other members.
 */
@Component({
  imports: [ButtonModule, FloatLabelModule, InputTextModule, ReactiveFormsModule],
  selector: "app-username-form-component",
  styleUrl: "../account-section.css",
  templateUrl: "./username-form.component.html",
})
export class UsernameFormComponent {
  //
  //   Interfaces
  //

  private readonly accountService = inject(AccountService);
  private readonly toastService = inject(MessageService);

  readonly user = input.required<User>();
  readonly userUpdated = output<User>();

  //
  //   State
  //

  readonly isSaving = signal(false);

  //
  //   Forms
  //

  readonly username = new FormControl("", {
    nonNullable: true,
    validators: [
      Validators.required,
      Validators.minLength(USERNAME_MIN_LENGTH),
      Validators.maxLength(USERNAME_MAX_LENGTH),
    ],
  });

  //
  //   Constructors
  //

  constructor() {
    effect(() => this.username.reset(this.user().username));
  }

  //
  //   Methods
  //

  public save(): void {
    const username = this.username.value.trim();

    if (this.username.invalid || username.length < USERNAME_MIN_LENGTH || this.isSaving()) {
      this.username.markAsTouched();
      return;
    }

    if (username === this.user().username) {
      return;
    }

    this.isSaving.set(true);
    this.accountService.updateUsername({ username }).subscribe({
      next: (user) => {
        this.isSaving.set(false);
        this.userUpdated.emit(user);
        this.toastService.add({
          severity: "success",
          summary: "Pseudo modifié",
          detail: `Les autres membres vous voient maintenant sous le nom « ${user.username} ».`,
          life: 5000,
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
}
