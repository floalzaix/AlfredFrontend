import { Component, inject, OnInit, signal } from "@angular/core";
import { DatePipe } from "@angular/common";
import { ButtonModule } from "primeng/button";
import { TagModule } from "primeng/tag";
import { ToastModule } from "primeng/toast";
import { MessageService } from "primeng/api";
import { Router, RouterLink } from "@angular/router";
import { CreateHouseholdComponent } from "../create-household.component/create-household.component";
import { ApiError } from "../../../core/models/error";
import { HouseholdListItem } from "../household.dto";
import { HouseholdsService } from "../households.service";

@Component({
  imports: [ButtonModule, TagModule, ToastModule, DatePipe, CreateHouseholdComponent, RouterLink],
  selector: "app-household-list-component",
  styleUrl: "./household-list.component.css",
  templateUrl: "./household-list.component.html",
})
export class HouseholdListComponent implements OnInit {
  private readonly householdsService = inject(HouseholdsService);
  private readonly toastService = inject(MessageService);
  private readonly router = inject(Router);

  readonly households = signal<HouseholdListItem[]>([]);
  readonly selectedHousehold = signal<string | null>(null);
  readonly isLoading = signal(true);
  readonly hasLoaded = signal(false);
  readonly deletingHouseholdId = signal<string | null>(null);

  ngOnInit(): void {
    this.loadHouseholds();
  }

  public loadHouseholds(): void {
    this.isLoading.set(true);
    this.householdsService.getHouseholds().subscribe({
      next: (households) => {
        this.households.set(households);
        this.hasLoaded.set(true);
        this.isLoading.set(false);
      },
      error: (error: ApiError) => {
        this.hasLoaded.set(true);
        this.isLoading.set(false);
        this.toastService.add({
          severity: "error",
          summary: error.title,
          detail: error.detail,
          life: 10000,
        });
      },
    });
  }

  // Selecting a household opens its page (rename, rooms).
  public selectHousehold(householdId: string): void {
    this.selectedHousehold.set(householdId);
    void this.router.navigate(["/households", householdId]);
  }

  public deleteHousehold(household: HouseholdListItem): void {
    if (household.role !== "Admin" || this.deletingHouseholdId() !== null) {
      return;
    }

    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer le foyer « ${household.name} » ? Cette action est définitive.`,
    );

    if (!confirmed) {
      return;
    }

    this.deletingHouseholdId.set(household.id);
    this.householdsService.deleteHousehold(household.id).subscribe({
      next: () => {
        if (this.selectedHousehold() === household.id) {
          this.selectedHousehold.set(null);
        }
        this.toastService.add({
          severity: "success",
          summary: "Foyer supprimé",
          detail: `Le foyer « ${household.name} » a été supprimé.`,
          life: 5000,
        });
        this.deletingHouseholdId.set(null);
        this.loadHouseholds();
      },
      error: (error: ApiError) => {
        this.deletingHouseholdId.set(null);
        this.toastService.add({
          severity: "error",
          summary: error.title,
          detail: error.detail,
          life: 10000,
        });
      },
    });
  }

  public onHouseholdCreated(): void {
    this.loadHouseholds();
  }
}
