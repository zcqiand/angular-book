import { Component, computed } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { AppError } from '../../core/interceptors/error.interceptor';
import { Contract } from './contract.model';

// 工程交付态组件（contracts-page.ts 为清单 18-10 逐字件，清单 18-11 在
// strictTemplates 下 TS2339/TS2532 编译不过，差异申报 D1——本文件为可编译版）：
// error() 声明类型是 Error | undefined，映射后的 AppError 用 computed 收敛，
// 模板经 @if (error(); as err) 收窄，对应 18.4 节「状态到视图的映射收敛进 computed」纪律
@Component({
  selector: 'app-contracts-page-build',
  imports: [],
  templateUrl: './contracts-page.build.html',
})
export class ContractsPageBuild {
  contracts = httpResource<Contract[]>(() => '/api/contracts', { defaultValue: [] });

  error = computed(() => this.contracts.error() as AppError | undefined);
}
