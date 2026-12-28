import { Component } from '@angular/core';
import { ScrollingModule } from '@angular/cdk/scrolling';

@Component({
  selector: 'app-cdk-example',
  imports: [ScrollingModule],
  templateUrl: './cdk-example.html',
  // 视口高度、行高与边框在组件样式文件里定义（见 cdk-example.scss）
  styleUrl: './cdk-example.scss',
})
export class CdkExample {
  // 200 行长列表：虚拟滚动只渲染可视区附近的行
  readonly rows = Array.from({ length: 200 }, (_, i) => ({
    id: i + 1,
    name: `设备记录 ${i + 1}`,
  }));
}
