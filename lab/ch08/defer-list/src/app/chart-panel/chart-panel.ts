import { Component } from '@angular/core';

@Component({
  selector: 'app-chart-panel',
  imports: [],
  templateUrl: './chart-panel.html',
})
export class ChartPanel {
  // 柱状图数据：图表区代码体量的承担者，经 @defer 与主包分离
  readonly bars = [
    { label: '光学', value: 42 },
    { label: '离心', value: 28 },
    { label: '显微', value: 19 },
  ];
}
