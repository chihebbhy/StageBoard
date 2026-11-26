import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatRadioModule } from '@angular/material/radio';
import { AuthService } from '../../core/auth.service';
import { Role } from '../../core/models';
import { matchFieldsValidator } from '../../shared/validators';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, MatIconModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatRadioModule],
  template: `
    <section class="panel form-card auth">
        <span class="logo-badge"><mat-icon>person_add</mat-icon></span>
        <h1>Créer un compte</h1>
        <p class="subtitle">Étudiant ou recruteur, rejoignez StageBoard en une minute.</p>
        <form [formGroup]="form" (ngSubmit)="submit()" class="form">
          <mat-radio-group formControlName="role" class="row" aria-label="Type de compte">
            <mat-radio-button value="STUDENT">Je suis étudiant(e)</mat-radio-button>
            <mat-radio-button value="COMPANY">Je recrute (entreprise)</mat-radio-button>
          </mat-radio-group>
          <mat-form-field>
            <mat-label>Nom complet</mat-label>
            <input matInput formControlName="name" autocomplete="name" />
            @if (form.controls.name.invalid) { <mat-error>Le nom est obligatoire</mat-error> }
          </mat-form-field>
          <mat-form-field>
            <mat-label>Email</mat-label>
            <input matInput type="email" formControlName="email" autocomplete="email" />
            @if (form.controls.email.invalid) { <mat-error>Email invalide</mat-error> }
          </mat-form-field>
          <mat-form-field>
            <mat-label>Mot de passe</mat-label>
            <input matInput type="password" formControlName="password" autocomplete="new-password" />
            @if (form.controls.password.invalid) { <mat-error>Au moins 6 caractères</mat-error> }
          </mat-form-field>
          <mat-form-field>
            <mat-label>Confirmer le mot de passe</mat-label>
            <input matInput type="password" formControlName="confirm" autocomplete="new-password" />
          </mat-form-field>
          @if (form.hasError('mismatch') && form.controls.confirm.touched) {
            <p class="danger">Les mots de passe ne correspondent pas</p>
          }
          <div class="actions">
            <a mat-button routerLink="/login">J'ai déjà un compte</a>
            <button mat-flat-button type="submit" [disabled]="form.invalid || saving()">Créer mon compte</button>
          </div>
        </form>
    </section>
  `,
})
export class RegisterPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly saving = signal(false);
  protected readonly form = inject(FormBuilder).nonNullable.group(
    {
      role: ['STUDENT' as Role, Validators.required],
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirm: ['', Validators.required],
    },
    { validators: matchFieldsValidator('password', 'confirm') },
  );

  submit(): void {
    const { confirm, ...data } = this.form.getRawValue();
    this.saving.set(true);
    this.auth.register(data).subscribe({
      // A new company account must create its company profile before posting offers.
      next: (r) => this.router.navigate([r.user.role === 'COMPANY' ? '/companies/new' : '/offers']),
      error: () => this.saving.set(false),
    });
  }
}
