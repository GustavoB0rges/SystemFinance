import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../../features/auth/model/auth.service';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/;

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly submitted = signal(false);
  protected readonly successMessage = signal<string | null>(null);
  protected readonly isLoading = this.authService.isLoading;
  protected readonly authError = this.authService.errorMessage;
  protected readonly isAuthenticated = this.authService.isAuthenticated;

  protected readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(72),
        Validators.pattern(PASSWORD_REGEX)
      ]
    ]
  });

  protected readonly emailControl = this.loginForm.controls.email;
  protected readonly passwordControl = this.loginForm.controls.password;

  protected readonly showEmailErrors = computed(
    () => this.submitted() || this.emailControl.touched
  );

  protected readonly showPasswordErrors = computed(
    () => this.submitted() || this.passwordControl.touched
  );

  protected async onSubmit(): Promise<void> {
    this.submitted.set(true);
    this.successMessage.set(null);
    this.authService.clearError();

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const loggedIn = await this.authService.login(this.loginForm.getRawValue());

    if (!loggedIn) {
      return;
    }

    this.successMessage.set('Login realizado com sucesso.');
    this.loginForm.reset();
    this.submitted.set(false);
    await this.router.navigate(['/dashboard']);
  }
}




