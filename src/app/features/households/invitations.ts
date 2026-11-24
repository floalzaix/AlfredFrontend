import { Component, inject, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { finalize } from "rxjs";
import { MessageService } from "primeng/api";
import { ButtonModule } from "primeng/button";
import { InputTextModule } from "primeng/inputtext";
import { ToastModule } from "primeng/toast";
import { ApiError } from "../../core/models/error";
import { InvitationsService } from "./invitations.service";

@Component({
  selector: "app-household-invitations",
  imports: [ReactiveFormsModule, ButtonModule, InputTextModule, ToastModule],
  templateUrl: "./invitations.html",
  styleUrl: "./invitations.css",
})
export class HouseholdInvitations {
  private readonly invitations = inject(InvitationsService);
  private readonly messages = inject(MessageService);
  readonly code = new FormControl("", { nonNullable: true, validators: [Validators.required, Validators.pattern(/^[a-z2-9]{16}$/i)] });
  readonly household = new FormControl("", { nonNullable: true, validators: [Validators.required, Validators.pattern(/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i)] });
  readonly joining = signal(false);
  readonly generating = signal(false);
  readonly generatedCode = signal("");
  readonly joined = signal(false);

  join(): void {
    if (this.code.invalid || this.joining()) return;
    this.joining.set(true);
    this.joined.set(false);
    this.invitations.join(this.code.value).pipe(finalize(() => this.joining.set(false))).subscribe({
      next: () => {
        this.code.reset();
        this.joined.set(true);
      },
      error: error => this.showError(error),
    });
  }

  generate(): void {
    if (this.household.invalid || this.generating()) return;
    this.generating.set(true);
    this.generatedCode.set("");
    this.invitations.generate(this.household.value).pipe(finalize(() => this.generating.set(false))).subscribe({
      next: code => this.generatedCode.set(code),
      error: error => this.showError(error),
    });
  }

  private showError(error: unknown): void {
    const message = error instanceof ApiError ? error : new ApiError();
    this.messages.add({ severity: "error", summary: message.title, detail: message.detail, life: 10000 });
  }
}
