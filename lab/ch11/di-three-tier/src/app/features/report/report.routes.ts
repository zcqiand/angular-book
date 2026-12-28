import { Routes } from '@angular/router';
import { ReportPage } from './report-page';
import { ReportStore } from './report-store';

export const reportRoutes: Routes = [
  {
    path: 'report',
    // 路由级 provider：进入 report 路由时建立一份 ReportStore，
    // 离开该路由时实例随路由注入器销毁；路由组件经 inject() 取到的就是这一份
    providers: [ReportStore],
    component: ReportPage,
  },
];
