import { Component, inject } from '@angular/core';
import { CounterService } from './counter.service';

@Component({
  selector: 'app-root',
  imports: [],
  templateUrl: './app.html',
})
export class App {
  // standalone 是 v22 新组件的默认形态，无须再写 standalone: true
  readonly title = '组件-模板-服务三角';
  // 服务经依赖注入进入组件，对应三角图右侧的注入边
  readonly counter = inject(CounterService);
}
