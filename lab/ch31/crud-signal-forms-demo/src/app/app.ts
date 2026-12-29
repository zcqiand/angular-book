import { Component } from '@angular/core';
import { ContractFormComponent } from './contract-form';

@Component({
  selector: 'app-root',
  // 装配页只负责把合同表单挂到页面：第 31 章对照写法收在 contract-form 组件内
  imports: [ContractFormComponent],
  templateUrl: './app.html',
})
export class App {}
