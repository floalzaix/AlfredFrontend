import { Component, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ToggleSwitch } from "primeng/toggleswitch";
import { ThemeService } from "../../../core/services/theme.service";

//
//   Component
//

@Component({
  imports: [FormsModule, ToggleSwitch],
  selector: "app-theme-toggle",
  styleUrl: "./theme-toggle.css",
  templateUrl: "./theme-toggle.html",
})
export class ThemeToggle {
  //
  //   Fields
  //

  private readonly themeService = inject(ThemeService);

  readonly isDark = this.themeService.isDark;

  //
  //   Methods
  //

  public onDarkModeChange(value: boolean): void {
    this.themeService.setDark(value);
  }
}
