import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MockDataService, Item } from '../mock-data.service';

@Component({
  selector: 'app-item-list',
  imports: [],
  templateUrl: './item-list.html',
})
export class ItemList {
  // 服务获取：inject() 的系统讲解在第 11 章，此处按写法使用
  private readonly data = inject(MockDataService);

  readonly keyword = signal('');

  // Observable 桥接为信号：数据到达前用初值 []
  readonly items = toSignal(this.data.items$, { initialValue: [] as Item[] });

  readonly filtered = computed(() =>
    this.items().filter((item) => item.label.includes(this.keyword()))
  );

  // 选中项随筛选源自动重置：源变即回到结果第一项
  readonly selected = linkedSignal(() => this.filtered()[0] ?? null);

  pick(item: Item): void {
    this.selected.set(item);
  }
}
