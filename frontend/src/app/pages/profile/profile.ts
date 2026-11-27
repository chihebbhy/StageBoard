import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/auth.service';
import { Role } from '../../core/models';
import { URL_PATTERN } from '../../shared/validators';
import { Avatar, coverStyle } from '../../shared/avatar';

export const ROLE_LABELS: Record<Role, string> = { STUDENT: 'Étudiant', COMPANY: 'Entreprise', ADMIN: 'Administrateur' };

/** "Mon profil": every role edits its name, photo, cover and bio, with a live preview. */
@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, RouterLink, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, Avatar],
  template: `
    @if (auth.user(); as user) {
      <section class="panel banner">
        <div class="banner-strip tall" [style.background-image]="cover(v().coverUrl)"></div>
        <div class="banner-body">
          <app-avatar [src]="v().avatarUrl" [name]="v().name" size="xl" round />
          <div class="banner-titles">
            <h1>{{ v().name || user.name }}</h1>
            <p>{{ roleLabels[user.role] }} · {{ user.email }}</p>
          </div>
          <div class="banner-actions">
            <a mat-stroked-button [routerLink]="['/users', user.id]"><mat-icon>visibility</mat-icon> Voir mon profil public</a>
          </div>
        </div>
        @if (v().bio) { <p class="bio">{{ v().bio }}</p> }
      </section>

      <section class="panel form-card edit">
        <h2>Personnaliser mon profil</h2>
        <p class="subtitle">L'aperçu ci-dessus se met à jour pendant la saisie.</p>
        <form [formGroup]="form" (ngSubmit)="submit()" class="form">
          <mat-form-field>
            <mat-label>Nom affiché</mat-label>
            <input matInput formControlName="name" />
            @if (form.controls.name.invalid) { <mat-error>Le nom est obligatoire</mat-error> }
          </mat-form-field>
          <mat-form-field>
            <mat-label>Lien de la photo de profil</mat-label>
            <input matInput formControlName="avatarUrl" placeholder="https://.../photo.jpg" />
            @if (form.controls.avatarUrl.invalid) { <mat-error>URL invalide (http:// ou https://)</mat-error> }
          </mat-form-field>
          <mat-form-field>
            <mat-label>Lien de l'image de couverture</mat-label>
            <input matInput formControlName="coverUrl" placeholder="https://.../banniere.jpg" />
            <mat-hint>Format large, par exemple 1200 × 400</mat-hint>
            @if (form.controls.coverUrl.invalid) { <mat-error>URL invalide (http:// ou https://)</mat-error> }
          </mat-form-field>
          <mat-form-field>
            <mat-label>Bio</mat-label>
            <textarea matInput rows="4" formControlName="bio" placeholder="Quelques mots sur vous..."></textarea>
            <mat-hint align="end">{{ v().bio.length }} / 500</mat-hint>
            @if (form.controls.bio.invalid) { <mat-error>500 caractères maximum</mat-error> }
          </mat-form-field>
          <div class="actions">
            @if (user.role === 'COMPANY' && user.company; as company) {
              <a mat-button [routerLink]="['/companies', company.id, 'edit']"><mat-icon>business</mat-icon> Personnaliser mon entreprise</a>
            }
            <button mat-flat-button type="submit" [disabled]="form.invalid || form.pristine || saving()">Enregistrer</button>
          </div>
        </form>
      </section>
    }
  `,
  styles: `
    .bio { margin: 0; padding: 0 28px 24px; color: var(--text-2); white-space: pre-line; }
    .edit { margin-top: 24px; }
    .edit h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; }
  `,
})
export class ProfilePage {
  protected readonly auth = inject(AuthService);
  private readonly snack = inject(MatSnackBar);
  protected readonly roleLabels = ROLE_LABELS;
  protected readonly cover = coverStyle;
  protected readonly saving = signal(false);

  private readonly user = this.auth.user();
  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: [this.user?.name ?? '', Validators.required],
    avatarUrl: [this.user?.avatarUrl ?? '', Validators.pattern(URL_PATTERN)],
    coverUrl: [this.user?.coverUrl ?? '', Validators.pattern(URL_PATTERN)],
    bio: [this.user?.bio ?? '', Validators.maxLength(500)],
  });
  protected readonly v = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() }) as () => ReturnType<typeof this.form.getRawValue>;

  submit(): void {
    this.saving.set(true);
    this.auth.updateProfile(this.form.getRawValue()).subscribe({
      next: () => {
        this.saving.set(false);
        this.form.markAsPristine();
        this.snack.open('Profil mis à jour', 'OK', { duration: 3000 });
      },
      error: () => this.saving.set(false),
    });
  }
}
