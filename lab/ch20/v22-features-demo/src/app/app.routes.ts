import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'signal-forms', pathMatch: 'full' },
  {
    path: 'signal-forms',
    loadComponent: () => import('./features/signal-forms/signal-forms-page').then((m) => m.SignalFormsPage),
  },
  {
    path: 'service-decorator',
    loadComponent: () => import('./features/service-decorator/service-decorator-page').then((m) => m.ServiceDecoratorPage),
  },
  {
    path: 'inject-async',
    loadComponent: () => import('./features/inject-async/inject-async-page').then((m) => m.InjectAsyncPage),
  },
  {
    path: 'angular-aria',
    loadComponent: () => import('./features/angular-aria/angular-aria-page').then((m) => m.AngularAriaPage),
  },
  {
    path: 'agent-skills',
    loadComponent: () => import('./features/agent-skills/agent-skills-page').then((m) => m.AgentSkillsPage),
  },
  {
    path: 'webmcp',
    loadComponent: () => import('./features/webmcp/webmcp-page').then((m) => m.WebMcpPage),
  },
];
