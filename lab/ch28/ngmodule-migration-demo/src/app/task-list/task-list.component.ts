import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { Task, TaskService } from '../task.service';
import { DatePipe } from '@angular/common';

@Component({
    selector: 'app-task-list',
    templateUrl: './task-list.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [DatePipe]
})
export class TaskListComponent {
  private taskService = inject(TaskService);


  get tasks(): Task[] {
    return this.taskService.tasks;
  }

  get lastRefreshed(): Date {
    return this.taskService.lastRefreshed();
  }

  toggle(id: number): void {
    this.taskService.toggle(id);
  }
}
