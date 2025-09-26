import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        CardModule,
        InputTextModule,
        PasswordModule,
        ButtonModule,
        MessageModule
    ],
    template: `
    <div class="login-container">
      <div class="login-card">
        <p-card header="Scripts Manager Login" styleClass="login-card-content">
          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
            <div class="p-field">
              <label for="email">Email</label>
              <input 
                type="email" 
                id="email" 
                pInputText 
                formControlName="email"
                placeholder="Enter your email"
                [class.p-invalid]="loginForm.get('email')?.invalid && loginForm.get('email')?.touched">
              <small 
                class="p-error" 
                *ngIf="loginForm.get('email')?.invalid && loginForm.get('email')?.touched">
                Email is required and must be valid
              </small>
            </div>

            <div class="p-field">
              <label for="password">Password</label>
              <p-password 
                id="password" 
                formControlName="password"
                placeholder="Enter your password"
                [feedback]="false"
                [toggleMask]="true"
                [class.p-invalid]="loginForm.get('password')?.invalid && loginForm.get('password')?.touched">
              </p-password>
              <small 
                class="p-error" 
                *ngIf="loginForm.get('password')?.invalid && loginForm.get('password')?.touched">
                Password is required
              </small>
            </div>

            <div class="p-message p-message-error" *ngIf="errorMessage">
              <i class="pi pi-times-circle"></i>
              <span>{{ errorMessage }}</span>
            </div>

            <div class="login-actions">
              <p-button 
                type="submit" 
                label="Login" 
                icon="pi pi-sign-in"
                [loading]="isLoading"
                [disabled]="loginForm.invalid">
              </p-button>
            </div>
          </form>
        </p-card>
      </div>
    </div>
  `,
    styles: [`
    .login-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 2rem;
    }

    .login-card {
      width: 100%;
      max-width: 400px;
    }

    .login-card-content {
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }

    .p-field {
      margin-bottom: 1.5rem;
    }

    .p-field label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: #333;
    }

    .login-actions {
      display: flex;
      justify-content: center;
      margin-top: 2rem;
    }

    .p-button {
      width: 100%;
      padding: 0.75rem;
    }

    .p-message {
      margin-bottom: 1rem;
    }

    .demo-credentials {
      margin-top: 2rem;
      padding: 1rem;
      background-color: #f8f9fa;
      border-radius: 4px;
      border-left: 4px solid #007bff;
    }

    .demo-credentials h4 {
      margin: 0 0 0.5rem 0;
      color: #007bff;
    }

    .demo-credentials p {
      margin: 0.25rem 0;
      font-size: 0.9em;
      color: #666;
    }
  `]
})
export class LoginComponent {
    loginForm: FormGroup;
    isLoading = false;
    errorMessage = '';

    constructor(
        private fb: FormBuilder,
        private authService: AuthService,
        private router: Router
    ) {
        this.loginForm = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required]]
        });
    }

    onSubmit() {
        if (this.loginForm.valid) {
            this.isLoading = true;
            this.errorMessage = '';

            this.authService.login(this.loginForm.value).subscribe({
                next: (response) => {
                    this.isLoading = false;
                    this.router.navigate(['/dashboard']);
                },
                error: (error) => {
                    this.isLoading = false;
                    this.errorMessage = error.error?.message || 'Login failed. Please check your credentials.';
                }
            });
        }
    }
}
