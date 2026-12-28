import { Component } from '@angular/core';

interface BarRow {
  label: string;
  value: number;
}

@Component({
  selector: 'app-stats-panel',
  imports: [],
  templateUrl: './stats-panel.html',
  styleUrls: ['./stats-panel.scss'],
})
export class StatsPanel {
  // 自绘轻量条形统计图：div 宽度按值占比换算，不引图表库（第 8 章轻量块口径）
  readonly bars: BarRow[] = [
    { label: '样本 A', value: 62 },
    { label: '样本 B', value: 48 },
    { label: '样本 C', value: 77 },
  ];

  readonly maxValue = Math.max(...this.bars.map((bar) => bar.value));

  barWidth(value: number): number {
    return Math.round((value / this.maxValue) * 100);
  }
}
