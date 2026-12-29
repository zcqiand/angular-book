import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./login/login-page').then((m) => m.LoginPage) },
  { path: 'admin', loadChildren: () => import('./admin/admin.routes').then((m) => m.ADMIN_ROUTES) },
  { path: 'reviewer', loadComponent: () => import('./reviewer/reviewer-page').then((m) => m.ReviewerPage) },
  { path: 'user', loadComponent: () => import('./user/user-page').then((m) => m.UserPage) },
  { path: '**', redirectTo: 'user' },
];