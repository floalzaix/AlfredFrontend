import { Component, inject } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { ThemeToggle } from "./shared/components/theme-toggle/theme-toggle";
import { ThemeService } from "./core/services/theme.service";

@Component({
  imports: [RouterOutlet, ThemeToggle],
  selector: "app-root",
  styleUrl: "./app.css",
  templateUrl: "./app.html",
})
export class App {
  //
  //   Constructors
  //

  constructor() {
    // Amorce le ThemeService (classe .app-dark + persistance) au boot.
    inject(ThemeService);
  }
}
