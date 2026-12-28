import { Injectable, computed, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class FilterStore {
  private readonly _keyword = signal('');
  readonly keyword = this._keyword.asReadonly();
  readonly hasKeyword = computed(() => this._keyword().trim().length > 0);

  setKeyword(keyword: string): void {
    this._keyword.set(keyword.trim());
  }
}
