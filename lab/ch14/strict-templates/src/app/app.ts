import { Component } from '@angular/core';
import { ProfileCard } from './profile-card/profile-card';
import { EventInput } from './event-input/event-input';
import { NullableUser } from './nullable-user/nullable-user';

@Component({
  selector: 'app-root',
  // 装配页只负责把案例挂到同一页面：imports 指向各案例目录的修复后版本，
  // 构建器的模板检查因此覆盖全部 3 个案例，构建与测试均以修复后形态为准
  imports: [ProfileCard, EventInput, NullableUser],
  templateUrl: './app.html',
})
export class App {}
