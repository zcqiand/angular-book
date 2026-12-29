import { Component, ChangeDetectionStrategy, computed, signal } from '@angular/core';

export interface Item {
  id: number;
  name: string;
  price: number;
}

@Component({
  selector: 'app-list-onpush',
  imports: [],
  templateUrl: './list-onpush.html',
  // 改动 1：声明 OnPush 策略，检查改由触发条件安排，不随无关的检查周期进行
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListOnpush {
  // 改动 2：列表状态收进可写信号，更新只从 set 与 update 进入
  // 为什么更新一律走信号：写入的那一刻框架才得知值已变化，
  // OnPush 收窄后的检查靠这条记录安排，绕过信号的赋值无人察觉
  readonly items = signal<Item[]>([]);
  // 搜索词也收进信号：它参与派生，散在普通字段里同样不可追踪
  readonly keyword = signal('');

  // 派生交 computed（第 9 章的口径）：依赖变化才重算，其余检查轮次复用缓存
  readonly filtered = computed(() => {
    const kw = this.keyword().trim();
    const list = this.items();
    return kw ? list.filter((item) => item.name.includes(kw)) : list;
  });

  onSearch(keyword: string): void {
    // 方法只做写入，不做计算：筛选结果由 filtered 的依赖追踪接管
    this.keyword.set(keyword);
  }
}