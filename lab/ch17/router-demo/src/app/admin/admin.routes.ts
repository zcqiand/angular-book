import { Routes } from '@angular/router';
import { projectResolver } from '../resolvers/project.resolver';

// 管理台子路由表（清单 17-4 与 17-11 合一）：tasks 子路由更具体，放在 projects 之前；
// projects/:projectId 挂 resolve 键做数据预取。
export const ADMIN_ROUTES: Routes = [
  {
    path: 'projects/:projectId/tasks/:taskId',
    loadComponent: () => import('./task/task-page').then((m) => m.TaskPage),
  },
  {
    path: 'projects/:projectId',
    loadComponent: () => import('./project/project-page').then((m) => m.ProjectPage),
    resolve: { project: projectResolver },
  },
];
