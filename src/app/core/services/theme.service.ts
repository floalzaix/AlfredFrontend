import { DOCUMENT } from "@angular/common";
import { effect, inject, Injectable, signal } from "@angular/core";

//
//   Constants
//

export const APP_DARK_CLASS = "app-dark";
const STORAGE_KEY = "alfred-theme";

type ThemeMode = "light" | "dark";

//
//   Service
//

@Injectable({ providedIn: "root" })
export class ThemeService {
  //
  //   Fields
  //

  private readonly document = inject(DOCUMENT);

  private readonly dark = signal(this.resolveInitialDark());

  readonly isDark = this.dark.asReadonly();

  //
  //   Constructors
  //

  constructor() {
    effect(() => {
      const isDark = this.dark();
      const root = this.document.documentElement;

      root.classList.toggle(APP_DARK_CLASS, isDark);
      root.style.colorScheme = isDark ? "dark" : "light";
      localStorage.setItem(STORAGE_KEY, isDark ? "dark" : "light");
    });
  }

  //
  //   Methods
  //

  public toggle(): void {
    this.dark.update((value) => !value);
  }

  public setDark(value: boolean): void {
    this.dark.set(value);
  }

  private resolveInitialDark(): boolean {
    const stored = localStorage.getItem(STORAGE_KEY) as ThemeMode | null;

    if (stored === "dark") {
      return true;
    }

    if (stored === "light") {
      return false;
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
}
