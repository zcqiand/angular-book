import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toObservable, toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs';

interface SearchResult {
  id: number;
  title: string;
}

@Component({
  selector: 'app-search-page-to-signal',
  templateUrl: './search-page.to-signal.html',
})
export class SearchPageToSignal {
  private readonly http = inject(HttpClient);
  readonly keyword = signal('');

  readonly results$ = toObservable(this.keyword).pipe(
    debounceTime(300),
    distinctUntilChanged(),
    switchMap((q) => this.http.get<SearchResult[]>('/api/search', { params: { q } })),
    takeUntilDestroyed(),
  );

  // 清单 21-4 形态：订阅在注入上下文建立一次，组件拿到的是信号
  readonly results = toSignal(this.results$, { initialValue: [] as SearchResult[] });

  onInput(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) {
      this.keyword.set(target.value);
    }
  }
}
