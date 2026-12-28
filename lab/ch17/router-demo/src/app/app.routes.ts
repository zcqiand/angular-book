import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./login/login-page').then((m) => m.LoginPage) },
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard('admin')],
    loadChildren: () => import('./admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    path: 'reviewer',
    canActivate: [authGuard, roleGuard('reviewer')],
    loadComponent: () => import('./reviewer/reviewer-page').then((m) => m.ReviewerPage),
  },
  {
    path: 'user',
    loadComponent: () => import('./user/user-page').then((m) => m.UserPage),
  },
  { path: '**', redirectTo: 'user' },
];
