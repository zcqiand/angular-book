import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { appConfig } from './app.config';
import { routes } from './app.routes';
import { AuthService } from './services/auth.service';
import { LoginPage } from './login/login-page';
import { UserPage } from './user/user-page';
import { ReviewerPage } from './reviewer/reviewer-page';
import { TaskPage } from './admin/task/task-page';
import { ProjectPage } from './admin/project/project-page';

// 实测清单（frags-ch017 MANIFEST）第 3/4 条的三角色路由行为断言：
// 未登录 /admin 重定向 /login 带 returnUrl；非 admin 访问 /admin 重定向 /user 带 denied=1；
// admin 访问嵌套参数地址渲染 TaskPage；resolve 预取渲染 ProjectPage；** 兜底落 /user。
describe('router-demo 三角色路由', () => {
  let router: Router;
  let harness: RouterTestingHarness;
  let auth: AuthService;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), ...appConfig.providers],
    });
    auth = TestBed.inject(AuthService);
    auth.logout();
    router = TestBed.inject(Router);
    harness = await RouterTestingHarness.create();
  });

  it('未登录访问 /admin 重定向 /login 且带 returnUrl', async () => {
    await harness.navigateByUrl('/admin', LoginPage);
    expect(router.url).toBe('/login?returnUrl=%2Fadmin');
    expect(document.body.querySelector('h2')?.textContent).toContain('登录页');
  });

  it('非 admin 角色访问 /admin 重定向 /user 且带 denied=1', async () => {
    auth.login('user');
    await harness.navigateByUrl('/admin', UserPage);
    expect(router.url).toBe('/user?denied=1');
  });

  it('admin 角色访问 /admin/projects/42/tasks/7 渲染 TaskPage 且参数绑定生效', async () => {
    auth.login('admin');
    const page = await harness.navigateByUrl('/admin/projects/42/tasks/7', TaskPage);
    expect(page.projectId()).toBe('42');
    expect(page.taskId()).toBe('7');
  });

  it('admin 角色访问 /admin/projects/42 渲染 ProjectPage 且预取数据就位', async () => {
    auth.login('admin');
    const page = await harness.navigateByUrl('/admin/projects/42', ProjectPage);
    expect(page.project()?.id).toBe('42');
    expect(page.project()?.name).toContain('演示项目 42');
  });

  it('reviewer 角色访问 /reviewer 守卫放行渲染审核队列', async () => {
    auth.login('reviewer');
    const page = await harness.navigateByUrl('/reviewer', ReviewerPage);
    expect(page).toBeInstanceOf(ReviewerPage);
  });

  it('未匹配地址落 ** 兜底重定向 /user', async () => {
    await harness.navigateByUrl('/no-such-page', UserPage);
    expect(router.url).toBe('/user');
  });
});
