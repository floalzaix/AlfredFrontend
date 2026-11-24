import { Component, inject, OnInit, signal } from "@angular/core";
import { DatePipe } from "@angular/common";
import { ButtonModule } from "primeng/button";
import { TagModule } from "primeng/tag";
import { ToastModule } from "primeng/toast";
import { MessageService } from "primeng/api";
import { CreateHouseholdComponent } from "../create-household.component/create-household.component";
import { ApiError } from "../../../core/models/error";
import { HouseholdListItem } from "../household.dto";
import { HouseholdsService } from "../households.service";

@Component({
  imports: [ButtonModule, TagModule, ToastModule, DatePipe, CreateHouseholdComponent],
  selector: "app-household-list-component",
  styleUrl: "./household-list.component.css",
  templateUrl: "./household-list.component.html",
})
export class HouseholdListComponent implements OnInit {
  private readonly householdsService = inject(HouseholdsService);
  private readonly toastService = inject(MessageService);

  readonly households = signal<HouseholdListItem[]>([]);
  readonly selectedHousehold = signal<string | null>(null);
  readonly isLoading = signal(true);
  readonly hasLoaded = signal(false);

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

  public selectHousehold(householdId: string): void {
    this.selectedHousehold.set(householdId);
  }
  
  public onHouseholdCreated(): void {
    this.loadHouseholds();
  }
}
