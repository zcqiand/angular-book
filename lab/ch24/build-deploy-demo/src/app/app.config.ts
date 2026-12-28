import { ApplicationConfig, inject, provideAppInitializer } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { RuntimeConfig } from './runtime-config';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    // 启动前的最后一步：config.json 读取完成之前，应用不开始渲染
    provideAppInitializer(async () => {
      const config = inject(RuntimeConfig);
      const res = await fetch('/assets/config.json');
      config.load(await res.json());
    }),
  ],
};
