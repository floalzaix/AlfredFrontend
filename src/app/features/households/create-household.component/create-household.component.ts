import { Component, inject, output, signal } from "@angular/core";
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { ButtonModule } from "primeng/button";
import { FloatLabelModule } from "primeng/floatlabel";
import { InputTextModule } from "primeng/inputtext";
import { ToastModule } from "primeng/toast";
import { MessageService } from "primeng/api";
import { ApiError } from "../../../core/models/error";
import { HouseholdResponse } from "../household.dto";
import { HouseholdsService } from "../households.service";

@Component({
  imports: [ButtonModule, FloatLabelModule, InputTextModule, ReactiveFormsModule, ToastModule],
  selector: "app-create-household-component",
  styleUrl: "./create-household.component.css",
  templateUrl: "./create-household.component.html",
})
export class CreateHouseholdComponent {
  private readonly householdsService = inject(HouseholdsService);
  private readonly toastService = inject(MessageService);

  readonly householdCreated = output<HouseholdResponse>();
  readonly isSubmitting = signal(false);
  readonly createdHousehold = signal<HouseholdResponse | null>(null);

  readonly form = new FormGroup({
    name: new FormControl("", {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/.*\S.*/), Validators.maxLength(100)],
    }),
  });

  public createHousehold(): void {
    if (this.form.invalid || this.isSubmitting()) {
      this.form.markAllAsTouched();
      return;
    }

    const name = this.form.controls.name.value.trim();
    this.isSubmitting.set(true);

    this.householdsService.createHousehold({ name }).subscribe({
      next: (household) => {
        this.createdHousehold.set(household);
        this.householdCreated.emit(household);
        this.form.reset({ name: "" });
        this.toastService.add({
          severity: "success",
          summary: "Foyer créé",
          detail: `Le foyer « ${household.name} » a été créé. Vous en êtes administrateur.`,
          life: 6000,
        });
        this.isSubmitting.set(false);
      },
      error: (error: ApiError) => {
        this.toastService.add({
          severity: "error",
          summary: error.title,
          detail: error.detail,
          life: 10000,
        });
        this.isSubmitting.set(false);
      },
    });
  }
}
