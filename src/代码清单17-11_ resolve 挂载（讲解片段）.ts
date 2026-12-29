{
  path: 'projects/:projectId',
  loadComponent: () => import('./project/project-page').then((m) => m.ProjectPage),
  resolve: { project: projectResolver },
},