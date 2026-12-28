import { Component, input, output } from '@angular/core';

// 合同数据的最小形状：本章测试只关心 id、名称与状态三个字段
export interface Contract {
  id: number;
  name: string;
  status: string;
}

@Component({
  selector: 'app-contract-card',
  // 模板内联在同一文件里：读者对照测试断言时不必再翻 html 文件
  template: `
    <div class="contract-card">
      <h3>{{ contract().name }}</h3>
      <p>状态：{{ contract().status }}</p>
      <button type="button" (click)="onSelect.emit(contract().id)">查看详情</button>
    </div>
  `,
})
export class ContractCardComponent {
  // 必填信号输入：父组件必须用 setInput 提供 contract，缺省时组件在开发期直接报错
  contract = input.required<Contract>();
  // 类型化输出：emit 的值限定为合同 id，父组件订阅时获得类型检查
  onSelect = output<number>();
}
