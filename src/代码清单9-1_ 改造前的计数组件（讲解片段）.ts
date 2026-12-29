export class CounterLegacy {
  count = 0;                     // 计数：普通字段
  items: Round[] = [];           // 轮次列表：普通字段

  getDouble(): number {          // 派生值靠方法现算
    return this.count * 2;
  }

  getTotalScore(): number {      // 合计也靠方法现算
    return this.items.reduce((sum, item) => sum + item.score, 0);
  }

  increment(): void {
    this.count += 1;
  }
}