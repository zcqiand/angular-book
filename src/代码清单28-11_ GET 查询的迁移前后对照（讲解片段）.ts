import { httpResource } from '@angular/common/http';

// 迁移前：手写 subscribe，加载与错误状态自己存
tasks: Task[] | undefined;
loading = false;
loadTasks() {
  this.loading = true;
  this.http.get<Task[]>('/api/tasks').subscribe({
    next: (data) => {
      this.tasks = data;
      this.loading = false;
    },
    error: () => {
      this.loading = false;
    },
  });
}

// 迁移后：值、错误与加载状态收进资源对象
tasksResource = httpResource<Task[]>(() => '/api/tasks', { defaultValue: [] });