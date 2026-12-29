import { Component, Injectable, inject } from '@angular/core';
import { Routes } from '@angular/router';

// 第一层（根级）：providedIn: 'root' 登记进根级 injector，全应用 1 份
@Injectable({ providedIn: 'root' })
export class ConfigService {
  readonly apiBase = 'https://api.example.com';
}

// 第二层（功能级）：provider 挂在路由配置的 providers 数组上，服务 reports 子树
export const routes: Routes = [
  {
    path: 'reports',
    component: ReportsPage,
    providers: [FeatureStore],   // 进入该路由子树才创建
  },
];

// 第三层（组件级）：provider 写在组件元数据的 providers 里，每个实例各 1 份
@Component({
  selector: 'app-local-panel',
  providers: [LocalStateService],
  templateUrl: './local-panel.html',
})
export class LocalPanel {
  private readonly local = inject(LocalStateService);
}