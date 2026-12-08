import { Component, inject, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { finalize, map } from "rxjs";
import { ConfirmationService, MessageService } from "primeng/api";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { ButtonModule } from "primeng/button";
import { InputTextModule } from "primeng/inputtext";
import { ToastModule } from "primeng/toast";
import { ApiError } from "../../core/models/error";
import { HouseholdMember, InvitationsService } from "./invitations.service";

@Component({
  selector: "app-household-invitations",
  imports: [ReactiveFormsModule, ButtonModule, InputTextModule, ToastModule, ConfirmDialogModule],
  providers: [ConfirmationService],
  templateUrl: "./invitations.html",
  styleUrl: "./invitations.css",
})
export class HouseholdInvitations {
  private readonly invitations = inject(InvitationsService);
  private readonly messages = inject(MessageService);
  private readonly confirmation = inject(ConfirmationService);
  readonly code = new FormControl("", { nonNullable: true, validators: [Validators.required, Validators.pattern(/^[a-z2-9]{16}$/i)] });
  readonly household = new FormControl("", { nonNullable: true, validators: [Validators.required, Validators.pattern(/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i)] });
  readonly joining = signal(false);
  readonly generating = signal(false);
  readonly generatedCode = signal("");
  readonly joined = signal(false);
  readonly members = signal<HouseholdMember[]>([]);
  readonly membersLoaded = signal(false);
  readonly managing = signal(false);

  loadMembers(): void {
    if (this.household.invalid || this.managing()) return;
    this.managing.set(true);
    this.invitations.members(this.household.value).pipe(finalize(() => this.managing.set(false))).subscribe({
      next: members => { this.members.set(members); this.membersLoaded.set(true); },
      error: error => this.showError(error),
    });
  }

  changeRole(member: HouseholdMember): void {
    if (this.managing()) return;
    this.managing.set(true);
    this.invitations.changeRole(this.household.value, member.userId, member.role === 0 ? "Member" : "Admin")
      .pipe(finalize(() => this.managing.set(false))).subscribe({
        next: () => this.members.update(members => members.map(item => item.userId === member.userId ? { ...item, role: item.role === 0 ? 1 : 0 } : item)), error: error => this.showError(error),
      });
  }

  remove(member: HouseholdMember): void {
    if (this.managing()) return;
    this.confirmation.confirm({
      message: `Retirer ${member.username} du foyer ?`,
      header: "Retirer un membre",
      acceptLabel: "Retirer",
      rejectLabel: "Annuler",
      accept: () => {
        this.managing.set(true);
        this.invitations.remove(this.household.value, member.userId).pipe(finalize(() => this.managing.set(false))).subscribe({
          next: () => this.members.update(members => members.filter(item => item.userId !== member.userId)),
          error: error => this.showError(error),
        });
      },
    });
  }

  replaceCode(regenerate: boolean): void {
    if (this.household.invalid || this.generating()) return;
    this.generating.set(true);
    const request = regenerate ? this.invitations.regenerate(this.household.value) : this.invitations.revoke(this.household.value).pipe(map(() => ""));
    request.pipe(finalize(() => this.generating.set(false))).subscribe({
      next: code => this.generatedCode.set(code ?? ""), error: error => this.showError(error),
    });
  }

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
