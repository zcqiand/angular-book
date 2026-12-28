import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AsyncPipe } from '@angular/common';
import { toObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs';

interface SearchResult {
  id: number;
  title: string;
}

@Component({
  selector: 'app-search-page',
  imports: [AsyncPipe],
  templateUrl: './search-page.html',
})
export class SearchPage {
  private readonly http = inject(HttpClient);
  readonly keyword = signal('');

  // 输入信号先转成流：调度发生在流上，组件类不手工管理定时器与请求
  readonly results$ = toObservable(this.keyword).pipe(
    debounceTime(300),
    distinctUntilChanged(),
    switchMap((q) => this.http.get<SearchResult[]>('/api/search', { params: { q } })),
    takeUntilDestroyed(),
  );

  onInput(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) {
      this.keyword.set(target.value);
    }
  }
}
