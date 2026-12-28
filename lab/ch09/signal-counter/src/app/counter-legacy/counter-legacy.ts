import { Component } from '@angular/core';

export interface Round {
  id: number;
  label: string;
  score: number;
}

@Component({
  selector: 'app-counter-legacy',
  imports: [],
  templateUrl: './counter-legacy.html',
})
export class CounterLegacy {
  // 改造前：状态散在普通字段，派生靠方法现算
  count = 0;
  items: Round[] = [
    { id: 1, label: '第 1 轮', score: 12 },
    { id: 2, label: '第 2 轮', score: 9 },
    { id: 3, label: '第 3 轮', score: 15 },
  ];

  getDouble(): number {
    return this.count * 2;
  }

  getTotalScore(): number {
    return this.items.reduce((sum, item) => sum + item.score, 0);
  }

  increment(): void {
    this.count += 1;
  }

  reset(): void {
    this.count = 0;
  }
}
