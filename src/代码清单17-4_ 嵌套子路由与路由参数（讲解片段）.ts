// admin.routes.ts：管理台子路由表，:projectId 与 :taskId 是路由参数
export const ADMIN_ROUTES: Routes = [
  {
    path: 'projects/:projectId/tasks/:taskId',
    loadComponent: () => import('./task/task-page').then((m) => m.TaskPage),
  },
  {
    path: 'projects/:projectId',
    loadComponent: () => import('./project/project-page').then((m) => m.ProjectPage),
  },
];