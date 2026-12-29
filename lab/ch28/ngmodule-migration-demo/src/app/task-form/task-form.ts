import { Component, signal } from '@angular/core';
import { inject } from '@angular/core';
import { FormField, form, required, minLength } from '@angular/forms/signals';
import { TaskService } from '../task.service';

@Component({
  selector: 'app-task-form',
  imports: [FormField],
  templateUrl: './task-form.html',
})
export class TaskForm {
  private taskService = inject(TaskService);

  // 数据源与字段树两层分工，第 16 章口径
  readonly model = signal({ title: '', estimate: 1 });
  readonly taskForm = form(this.model, (schemaPath) => {
    required(schemaPath.title, { message: '任务名必填' });
    minLength(schemaPath.title, 2, { message: '任务名至少 2 个字符' });
  });

  submit(): void {
    if (!this.taskForm().valid()) {
      return;
    }
    const { title, estimate } = this.model();
    this.taskService.add(title.trim(), Number(estimate));
    this.taskForm().reset({ title: '', estimate: 1 });
  }
}
