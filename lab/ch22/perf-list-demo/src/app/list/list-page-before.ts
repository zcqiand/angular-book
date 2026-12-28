import { Component } from '@angular/core';
import { StatsPanel } from '../stats-panel/stats-panel';
import { MOCK_ITEMS, LabItem } from '../mock-items';

@Component({
  selector: 'app-list-page-before',
  imports: [StatsPanel],
  templateUrl: './list-page-before.html',
  styleUrls: ['./list-page-before.scss'],
})
export class ListPageBefore {
  // 基线：普通字段持有数据，每轮检查都无法跳过
  items: LabItem[] = MOCK_ITEMS;

  // 无关字段：只被鼠标移动写入，与列表数据无关（第 12 章同一复现口径）
  lastMoveAt = 0;

  // 过滤写成方法：每次接受检查都重新执行一遍
  filteredItems(): LabItem[] {
    return this.items.filter((item) => !item.done);
  }

  // 无关移动的复现入口：事件处理器只写无关字段
  onMouseMove(): void {
    this.lastMoveAt = Date.now();
  }

  onToggleDone(id: number): void {
    const target = this.items.find((item) => item.id === id);
    if (target) {
      target.done = !target.done;
    }
  }
}
