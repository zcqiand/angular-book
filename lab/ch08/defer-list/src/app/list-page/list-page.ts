import { Component } from '@angular/core';
import { ChartPanel } from '../chart-panel/chart-panel';
import { MOCK_ITEMS, MockItem } from '../mock-items';

// 页面加载状态：三态用联合类型表达（第 2 章的联合类型口径）
type LoadState = 'loading' | 'ready' | 'error';

@Component({
  selector: 'app-list-page',
  imports: [ChartPanel],
  templateUrl: './list-page.html',
})
export class ListPage {
  status: LoadState = 'ready';
  readonly rows: MockItem[] = MOCK_ITEMS;
}
