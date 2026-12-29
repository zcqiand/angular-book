import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TaskForm } from './task-form/task-form';
import { TaskListComponent } from './task-list/task-list.component';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TaskForm, TaskListComponent]
})
export class AppComponent {
  title = 'ngmodule-migration-demo';
}
