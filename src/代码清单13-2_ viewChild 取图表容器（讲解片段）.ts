import { Component, ElementRef, viewChild } from '@angular/core';

@Component({
  selector: 'app-chart-panel',
  templateUrl: './chart-panel.html',
})
export class ChartPanel {
  // required：把「元素必然存在」写成类型约束，读值无须空值收窄
  readonly chartHost = viewChild.required<ElementRef<HTMLCanvasElement>>('chartHost');

  readContainer(): void {
    // 渲染就绪后调用读到画布实例；若不用 required，
    // 渲染完成前同一行读值可能为 undefined
    const host = this.chartHost();
  }
}