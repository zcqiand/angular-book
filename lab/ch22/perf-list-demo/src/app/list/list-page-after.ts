import { Component, ChangeDetectionStrategy, computed, signal } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { StatsPanel } from '../stats-panel/stats-panel';
import { MOCK_ITEMS, LabItem } from '../mock-items';

@Component({
  selector: 'app-list-page-after',
  imports: [StatsPanel, NgOptimizedImage],
  templateUrl: './list-page-after.html',
  styleUrls: ['./list-page-after.scss'],
  // 改动 1：声明 OnPush，检查改由触发条件安排（第 12 章口径）
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListPageAfter {
  // 改动 2：数据收进信号，更新只从 set 与 update 进入
  readonly items = signal<ReadonlyArray<LabItem>>(MOCK_ITEMS);

  // 无关字段收进信号：模板不读它，移动只更新这个值，不触动列表的派生与绑定
  readonly lastMoveAt = signal(0);

  // 过滤交 computed：依赖未变期间复用缓存
  readonly visibleItems = computed(() =>
    this.items().filter((item) => !item.done),
  );

  onMouseMove(): void {
    this.lastMoveAt.set(Date.now());
  }

  onToggleDone(id: number): void {
    this.items.update((current) =>
      current.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      ),
    );
  }
}
