// 清单 19-7/19-9（原编号 19-1/19-3 讲解片段）主张：keyword 经 asReadonly() 暴露成只读信号，
// 组件外直接改写 keyword 应在编译期报错。本探针故意直写 keyword.set()，
// 期望编译期诊断 TS2339（Property 'set' does not exist on type 'Signal<string>'）。
// 本文件按 *.broken.ts 约定被 tsconfig.app.json / tsconfig.spec.json 排除，
// 实测抓取的诊断原文记 README（readonly-probe 一节）。
import { Injectable, inject } from '@angular/core';
import { FilterStore } from './filter.store';

@Injectable({ providedIn: 'root' })
export class ReadonlyProbe {
  private readonly filter = inject(FilterStore);

  breakReadonly(): void {
    this.filter.keyword.set('直接改写');
  }
}
