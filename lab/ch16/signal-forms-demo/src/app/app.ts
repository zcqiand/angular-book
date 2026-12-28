import { Component } from '@angular/core';
import { RegisterForm } from './register-form/register-form';

@Component({
  selector: 'app-root',
  // 装配页只负责把注册表单挂到页面：第 16 章全部写法都收在 register-form 组件内
  imports: [RegisterForm],
  templateUrl: './app.html',
})
export class App {}
