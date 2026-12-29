import { Component } from '@angular/core';
import { STAGE_LABELS } from './flow-machine';

// 装配页只负责把七阶段状态链渲染出来：状态机本体收在 flow-machine 与 flow-guards
// 两个模块（清单 32-16 / 32-17），本页给 ng build 一个真实消费方。
@Component({
  selector: 'app-root',
  template: `
    <h1>试验流程引擎——七阶段状态机（教学复刻）</h1>
    <ol>
      @for (item of stages; track item.stage) {
        <li>{{ item.stage }}：{{ item.label }}</li>
      }
    </ol>
  `,
})
export class App {
  readonly stages = Object.entries(STAGE_LABELS).map(([stage, label]) => ({
    stage,
    label,
  }));
}
