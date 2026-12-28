import { ApplicationConfig } from '@angular/core';

// 截至 Angular v22.x：zoneless 为新项目默认，无须额外 provider；
// Material v22 M3 主题下 ng add 路线亦不注入动画 provider（实测 _work/ng-add 探针）。
export const appConfig: ApplicationConfig = {
  providers: [],
};
