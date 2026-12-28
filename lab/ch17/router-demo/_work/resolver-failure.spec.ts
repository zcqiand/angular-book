import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { throwError } from 'rxjs';
import { routes } from './app.routes';
import { AuthService } from './services/auth.service';
import { ProjectService } from './services/project.service';
import { UserPage } from './user/user-page';

// 实测清单第 6 条：Resolver 失败路径——getById 抛错时导航失败、页面停留来源页。
// 用 stub 覆盖 ProjectService 直接实测「Resolver 抛错 → 导航错误路径」，
// 不动正式服务文件（取不到即抛错的正式件变体留给 17.9 练习 3）。
describe('Resolver 失败路径', () => {
  let router: Router;
  let harness: RouterTestingHarness;
  let auth: AuthService;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideZonelessChangeDetection(),
        {
          provide: ProjectService,
          useValue: { getById: () => throwError(() => new Error('mock: 预取失败')) },
        },
      ],
    });
    auth = TestBed.inject(AuthService);
    auth.login('admin');
    router = TestBed.inject(Router);
    harness = await RouterTestingHarness.create();
  });

  it('getById 抛错时导航失败，页面停留在来源页', async () => {
    // 先落到来源页 /user
    await harness.navigateByUrl('/user', UserPage);
    expect(document.body.textContent).toContain('普通用户页');
    // 再访问预取失败的目标地址：导航中止
    await expect(harness.navigateByUrl('/admin/projects/42')).rejects.toThrow();
    expect(router.url).toBe('/user');
    expect(document.body.textContent).toContain('普通用户页');
  });
});
