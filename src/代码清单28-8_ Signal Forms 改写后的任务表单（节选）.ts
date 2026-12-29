import { Component, signal } from '@angular/core';
import { FormField, form, required, minLength } from '@angular/forms/signals';

@Component({
  selector: 'app-task-form',
  imports: [FormField],
  templateUrl: './task-form.html',
})
export class TaskForm {
  // 数据源与字段树两层分工，第 16 章口径
  readonly model = signal({ title: '', estimate: 1 });
  readonly taskForm = form(this.model, (schemaPath) => {
    required(schemaPath.title, { message: '任务名必填' });
    minLength(schemaPath.title, 2, { message: '任务名至少 2 个字符' });
  });
}