import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();
  });

  it('shows login and register links to anonymous visitors', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Connexion');
    expect(text).toContain('Inscription');
    expect(text).not.toContain('Mes candidatures');
  });

  it('toggles dark mode and remembers the choice', () => {
    localStorage.setItem('jobboard.theme', 'light');
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const root = document.documentElement;
    expect(root.classList.contains('dark')).toBeFalse();

    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.theme-toggle')!.click();
    fixture.detectChanges();
    expect(root.classList.contains('dark')).toBeTrue();
    expect(localStorage.getItem('jobboard.theme')).toBe('dark');
    root.classList.remove('dark');
  });
});
