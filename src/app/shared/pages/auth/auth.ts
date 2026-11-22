import { Component } from '@angular/core';
import { AuthComponent } from '../../../features/auth/auth.component/auth.component';

@Component({
  imports: [
    AuthComponent
  ],
  selector: 'app-auth-page',
  styleUrl: './auth.css',
  templateUrl: './auth.html',
})
export class AuthPage {}
