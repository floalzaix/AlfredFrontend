import { Component, inject, signal } from "@angular/core";
import { Router } from "@angular/router";
import { ToastModule } from "primeng/toast";
import { MessageService } from "primeng/api";
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { FloatLabelModule } from "primeng/floatlabel";
import { ButtonModule } from "primeng/button";
import { InputTextModule } from "primeng/inputtext";
import { SelectButton } from "primeng/selectbutton";
import { AuthService } from "../auth.service";
import { ApiError } from "../../../core/models/error";

//
//   Enums
//

enum AuthState {
  LOGIN = "login",
  REGISTER = "register",
}

//
//   Interfaces
//

interface AuthModeOption {
  label: string;
  value: AuthState;
}

//
//   Component
//

@Component({
  imports: [
    ToastModule,
    FormsModule,
    ReactiveFormsModule,
    FloatLabelModule,
    ButtonModule,
    InputTextModule,
    SelectButton,
  ],
  selector: "app-auth-component",
  styleUrl: "./auth.component.css",
  templateUrl: "./auth.component.html",
})
export class AuthComponent {
  AuthState = AuthState;

  //
  //   Fields
  //

  private readonly toastService = inject(MessageService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  //
  //   State
  //

  readonly state = signal<AuthState>(AuthState.LOGIN);

  readonly authModes: AuthModeOption[] = [
    { label: "Connexion", value: AuthState.LOGIN },
    { label: "Inscription", value: AuthState.REGISTER },
  ];

  //
  //   Forms
  //

  readonly loginForm: FormGroup = new FormGroup({
    email: new FormControl("", [Validators.required, Validators.email]),
    password: new FormControl("", [Validators.required]),
  });

  readonly registerForm: FormGroup = new FormGroup({
    username: new FormControl("", [Validators.required]),
    email: new FormControl("", [Validators.required, Validators.email]),
    password: new FormControl("", [Validators.required]),
    confirmPassword: new FormControl("", [Validators.required]),
  });

  //
  //   Methods
  //

  public onAuthModeChange(value: AuthState): void {
    this.state.set(value);
  }

  public login(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.toastService.add({
        severity: "warn",
        summary: "Formulaire incomplet",
        detail: "Saisissez une adresse email valide et votre mot de passe.",
        life: 5000,
      });
      return;
    }

    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        void this.router.navigateByUrl("/households");
      },
      error: (error: ApiError) => {
        this.toastService.add({
          severity: "error",
          summary: error.title,
          detail: error.detail,
          life: 10000,
        });
      },
    });
  }

  public register(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      this.toastService.add({
        severity: "warn",
        summary: "Formulaire incomplet",
        detail: "Renseignez tous les champs avec une adresse email valide.",
        life: 5000,
      });
      return;
    }

    this.authService.register(this.registerForm.value).subscribe({
      next: () => {
        void this.router.navigate(["/homes"]);
        this.toastService.add({
          severity: "success",
          summary: "Inscription réussie",
          detail: "Votre compte a été créé et vous êtes connecté.",
          life: 5000,
        });
        void this.router.navigateByUrl("/households");
      },
      error: (error: ApiError) => {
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
