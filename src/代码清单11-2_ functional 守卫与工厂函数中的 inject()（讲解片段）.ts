import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { AuthService } from './auth.service';
import { ConfigService } from './config.service';

// functional 守卫：路由的访问控制函数，没有类，也没有 constructor
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);   // 守卫执行时由框架调用，处于注入上下文
  return auth.isLoggedIn();
};

// 普通类的构造参数由调用方代码传入，不走框架注入
export class ReportService {
  constructor(private readonly config: ConfigService) {}
}

// 工厂函数：组装并返回服务实例，实例的依赖先经 inject() 取到
export function createReportService(): ReportService {
  const config = inject(ConfigService);   // 工厂函数在注入上下文中执行
  return new ReportService(config);
}