import { HttpClient } from '@angular/common/http';
import { inject, signal } from '@angular/core';
import { Observable, finalize, tap } from 'rxjs';

/**
 * Shared CRUD logic for one REST resource.
 * State lives in signals: components read `items()` / `loading()` and re-render automatically
 * when create/update/remove patch the list.
 */
export abstract class CrudService<T extends { id: number }> {
  protected readonly http = inject(HttpClient);
  protected abstract readonly url: string;

  readonly items = signal<T[]>([]);
  readonly loading = signal(false);

  load(params: Record<string, string> = {}): void {
    this.loading.set(true);
    this.http
      .get<T[]>(this.url, { params })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe((items) => this.items.set(items));
  }

  get(id: number): Observable<T> {
    return this.http.get<T>(`${this.url}/${id}`);
  }

  create(body: object): Observable<T> {
    return this.http.post<T>(this.url, body).pipe(tap((item) => this.items.update((list) => [item, ...list])));
  }

  update(id: number, body: object): Observable<T> {
    return this.http
      .put<T>(`${this.url}/${id}`, body)
      .pipe(tap((item) => this.items.update((list) => list.map((x) => (x.id === id ? { ...x, ...item } : x)))));
  }

  remove(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.url}/${id}`)
      .pipe(tap(() => this.items.update((list) => list.filter((x) => x.id !== id))));
  }
}
