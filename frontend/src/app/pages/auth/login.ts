import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, MatIconModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <section class="panel form-card auth">
        <span class="logo-badge"><mat-icon>lock_open</mat-icon></span>
        <h1>Bon retour !</h1>
        <p class="subtitle">Connectez-vous pour postuler ou gérer vos offres.</p>
        <form [formGroup]="form" (ngSubmit)="submit()" class="form">
          <mat-form-field>
            <mat-label>Email</mat-label>
            <input matInput type="email" formControlName="email" autocomplete="email" />
            @if (form.controls.email.hasError('required')) { <mat-error>L'email est obligatoire</mat-error> }
            @if (form.controls.email.hasError('email')) { <mat-error>Email invalide</mat-error> }
          </mat-form-field>
          <mat-form-field>
            <mat-label>Mot de passe</mat-label>
            <input matInput type="password" formControlName="password" autocomplete="current-password" />
            @if (form.controls.password.hasError('required')) { <mat-error>Le mot de passe est obligatoire</mat-error> }
          </mat-form-field>
          <div class="actions">
            <a mat-button routerLink="/register">Créer un compte</a>
            <button mat-flat-button type="submit" [disabled]="form.invalid || saving()">Se connecter</button>
          </div>
        </form>
    </section>
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly saving = signal(false);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit(): void {
    const { email, password } = this.form.getRawValue();
    this.saving.set(true);
    this.auth.login(email, password).subscribe({
      next: () => this.router.navigateByUrl(this.route.snapshot.queryParamMap.get('returnUrl') ?? '/offers'),
      error: () => this.saving.set(false),
    });
  }
}
