import { Component, input } from '@angular/core';

// 与清单 17-6 同一写法：路由参数直接成为组件输入，名字与路由参数同名
@Component({
  selector: 'app-task-page',
  template: `
    <h2>任务详情</h2>
    <p data-testid="task-route-params">项目 {{ projectId() }} 的任务 {{ taskId() }}</p>
  `,
})
export class TaskPage {
  projectId = input.required<string>();
  taskId = input.required<string>();
}
