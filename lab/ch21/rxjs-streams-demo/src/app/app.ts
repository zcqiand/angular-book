import { Component } from '@angular/core';
import { SearchPage } from './search/search-page';
import { SearchPageToSignal } from './search/search-page.to-signal';
import { SearchPageMergeMap } from './search/search-page.mergemap';

@Component({
  selector: 'app-root',
  imports: [SearchPage, SearchPageToSignal, SearchPageMergeMap],
  template: `
    <main>
      <h1>RxJS 流与管道（第 21 章演示工程）</h1>
      <h2>方案一 AsyncPipe（清单 21-1 / 21-3）</h2>
      <app-search-page />
      <h2>方案二 toSignal（清单 21-4 形态）</h2>
      <app-search-page-to-signal />
      <h2>对照 mergeMap（清单 21-2 写法）</h2>
      <app-search-page-mergemap />
    </main>
  `,
})
export class App {}
