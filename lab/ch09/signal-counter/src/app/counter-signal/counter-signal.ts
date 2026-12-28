import { Component, computed, effect, signal } from '@angular/core';

export interface Round {
  id: number;
  label: string;
  score: number;
}

@Component({
  selector: 'app-counter-signal',
  imports: [],
  templateUrl: './counter-signal.html',
})
export class CounterSignal {
  // 计数状态：可写信号，页面里唯一的事实来源
  readonly count = signal(0);
  // 派生值：依赖变化时惰性重算并缓存
  readonly double = computed(() => this.count() * 2);
  // 轮次列表：可写信号，列表整体替换或追加
  readonly items = signal<Round[]>([
    { id: 1, label: '第 1 轮', score: 12 },
    { id: 2, label: '第 2 轮', score: 9 },
    { id: 3, label: '第 3 轮', score: 15 },
  ]);
  // 合计：从轮次列表派生的只读统计
  readonly totalScore = computed(() =>
    this.items().reduce((sum, item) => sum + item.score, 0)
  );

  constructor() {
    // 副作用：count 变化即写入 localStorage，组件销毁时自动清理
    effect(() => {
      localStorage.setItem('last-count', String(this.count()));
    });
  }

  increment(): void {
    this.count.update((v) => v + 1);
  }

  reset(): void {
    this.count.set(0);
  }

  addItem(score: number): void {
    this.items.update((list) => [
      ...list,
      { id: list.length + 1, label: `第 ${list.length + 1} 轮`, score },
    ]);
  }
}
