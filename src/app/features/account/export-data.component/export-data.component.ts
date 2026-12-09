import { Component, DestroyRef, inject, signal } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { ButtonModule } from "primeng/button";
import { MessageService } from "primeng/api";
import { ApiError } from "../../../core/models/error";
import { AccountService } from "../account.service";

/** TEC-05: explicit user download; personal data never enters local storage. */
@Component({
  selector: "app-export-data-component",
  imports: [ButtonModule],
  template: `
    <section class="app-surface app-stack" aria-labelledby="export-title">
      <h2 id="export-title">Mes données personnelles</h2>
      <p>Téléchargez votre profil et la liste de vos foyers, avec votre rôle et vos dates d'adhésion, dans un fichier JSON lisible.</p>
      <p-button label="Exporter mes données" icon="pi pi-download" severity="contrast" [loading]="loading()" [disabled]="loading()" (onClick)="download()" />
      @if (downloaded()) { <p role="status">Le téléchargement a été lancé.</p> }
    </section>`,
  styles: `:host { display: block; min-width: 0; } section { padding: clamp(1rem, 3vw, 1.5rem); } h2, p { margin: 0; } h2 { font-size: 1.1rem; }`,
})
export class ExportDataComponent {
  private readonly service = inject(AccountService);
  private readonly toast = inject(MessageService);
  private readonly destroyRef = inject(DestroyRef);
  readonly loading = signal(false);
  readonly downloaded = signal(false);

  download(): void {
    if (this.loading()) return;
    this.loading.set(true);
    this.downloaded.set(false);
    this.service.exportPersonalData().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: data => {
        const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = "alfred-personal-data.json";
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        this.loading.set(false);
        this.downloaded.set(true);
      },
      error: (error: ApiError) => {
        this.loading.set(false);
        this.toast.add({ severity: "error", summary: error.title, detail: error.detail, life: 10000 });
      },
    });
  }
}
