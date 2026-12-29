import { Injectable, signal } from '@angular/core';

// 形态一：@Injectable() 写法（第 10 章清单 10-7 的 MockDataService 即此形态）
@Injectable({ providedIn: 'root' })
export class CounterStore {
  readonly count = signal(0);
}

// 形态二：@Service() 写法（Angular 22 新增的服务声明装饰器表面）
// import { Service } from '@angular/core';
// 导入来源 @angular/core、自动根级 provided 已实测（lab/ch11）；选项面以 angular.dev 当期文档为准
@Service()
export class CounterStore {
  readonly count = signal(0);
}