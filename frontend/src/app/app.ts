import { Component, effect, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from './core/auth.service';
import { Avatar } from './shared/avatar';
import { Role } from './core/models';

const THEME_KEY = 'jobboard.theme'; // same key as the pre-boot script in index.html

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatButtonModule, MatIconModule, Avatar],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly roleLabels: Record<Role, string> = { STUDENT: 'Étudiant', COMPANY: 'Entreprise', ADMIN: 'Administrateur' };

  /** Saved choice first, otherwise the OS preference. */
  protected readonly dark = signal(
    localStorage.getItem(THEME_KEY) ? localStorage.getItem(THEME_KEY) === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches,
  );

  constructor() {
    effect(() => document.documentElement.classList.toggle('dark', this.dark()));
  }

  toggleTheme(): void {
    this.dark.update((d) => !d);
    localStorage.setItem(THEME_KEY, this.dark() ? 'dark' : 'light');
  }
}
