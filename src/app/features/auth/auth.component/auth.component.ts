import { Component, inject, signal } from '@angular/core';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { FloatLabelModule } from 'primeng/floatlabel';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '../auth.service';
import { ApiError } from '../../../core/models/error';

//
//   Enums
//

enum AuthState {
  LOGIN = 'login',
  REGISTER = 'register'
}

//
//   Component
//

@Component({
  imports: [
    ToastModule,
    ReactiveFormsModule,
    FloatLabelModule,
    ButtonModule
  ],
  selector: 'app-auth-component',
  styleUrl: './auth.component.css',
  templateUrl: './auth.component.html',
})
export class AuthComponent {
  AuthState = AuthState;

  //
  //   Interface
  //

  private readonly toastService = inject(MessageService);
  private readonly authService = inject(AuthService);

  //
  //   State
  //

  private readonly state = signal<AuthState>(AuthState.REGISTER);

  //
  //   Forms
  //

  private readonly loginForm: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
  });

  private readonly registerForm: FormGroup = new FormGroup({
    username: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
    confirmPassword: new FormControl('', [Validators.required]),
  });

  //
  //   Methods
  //

  public login() {
    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        this.toastService.add({
          severity: 'success',
          summary: 'Connexion réussie',
          detail: 'Vous êtes maintenant connecté.',
          life: 3000,
        });
      },
      error: (error: ApiError) => {
        this.toastService.add({
          severity: 'error',
          summary: error.title,
          detail: error.detail,
          life: 10000,
        });
      },
    });
  }

  public register() {
    this.authService.register(this.registerForm.value).subscribe({
      next: () => {
        this.toastService.add({
          severity: 'success',
          summary: 'Inscription réussie',
          detail: 'Vous êtes maintenant inscrit.',
        });
      },
      error: (error: ApiError) => {
        this.toastService.add({
          severity: 'error',
          summary: error.title,
          detail: error.detail,
          life: 10000,
        });
      },
    });
  }
}
