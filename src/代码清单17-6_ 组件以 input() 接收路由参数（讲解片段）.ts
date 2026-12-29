export class TaskPage {
  // 路由参数直接成为组件输入，名字与路由参数同名
  projectId = input.required<string>();
  taskId = input.required<string>();
}