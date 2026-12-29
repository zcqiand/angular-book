import { Component, inject } from '@angular/core';
import { ConfigService } from './config.service';

@Component({
  selector: 'app-config-panel',
  imports: [],
  templateUrl: './config-panel.html',
})
export class ConfigPanel {
  // 写法一（传统）：constructor 参数注入，框架创建组件时按参数类型传入实例
  // constructor(private readonly config: ConfigService) {}

  // 写法二（现行惯例）：字段初始化处调用 inject()
  // 依赖声明与字段声明合并成一行，constructor 不再为传参而存在
  private readonly config = inject(ConfigService);
}