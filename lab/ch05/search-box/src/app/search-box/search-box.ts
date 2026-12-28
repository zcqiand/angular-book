import { Component, computed, input, model, output } from '@angular/core';

export interface SearchItem {
  id: number;
  label: string;
}

@Component({
  selector: 'app-search-box',
  imports: [],
  templateUrl: './search-box.html',
})
export class SearchBox {
  // 必填输入：父组件不传时编译报错
  readonly keyword = input.required<string>();
  // 输出事件：负载类型是 SearchItem
  readonly picked = output<SearchItem>();
  // 双向模型：父组件可用 [(value)] 绑定
  readonly value = model<string>('');

  // 派生过滤关键字，输入变化时自动跟随
  readonly lowered = computed(() => this.keyword().toLowerCase());

  readonly items: SearchItem[] = [
    { id: 1, label: '光谱仪' },
    { id: 2, label: '离心机' },
  ];

  onType(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.value.set(target.value);
  }

  pick(item: SearchItem): void {
    this.picked.emit(item);
  }
}
