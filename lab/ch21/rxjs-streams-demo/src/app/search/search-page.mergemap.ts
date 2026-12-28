import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AsyncPipe } from '@angular/common';
import { toObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, mergeMap } from 'rxjs';

interface SearchResult {
  id: number;
  title: string;
}

@Component({
  selector: 'app-search-page-mergemap',
  imports: [AsyncPipe],
  templateUrl: './search-page.mergemap.html',
})
export class SearchPageMergeMap {
  private readonly http = inject(HttpClient);
  readonly keyword = signal('');

  // 与清单 21-1 的唯一差别在切换方式：mergeMap 不退订上一个内部请求
  readonly results$ = toObservable(this.keyword).pipe(
    debounceTime(300),
    distinctUntilChanged(),
    mergeMap((q) => this.http.get<SearchResult[]>('/api/search', { params: { q } })),
    takeUntilDestroyed(),
  );

  onInput(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) {
      this.keyword.set(target.value);
    }
  }
}
