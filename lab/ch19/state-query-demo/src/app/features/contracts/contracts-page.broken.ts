// 本文件=清单 19-9 的逐字原版（直传对象形态），按 *.broken.ts 约定被 tsconfig.app.json 排除。
// 实测：injectMutation 直传对象在 @tanstack/angular-query 全系版本（rc.0~5.109.0）与
// @tanstack/angular-query-experimental 全系版本（5.20.1~5.107.2）均为 TS2353 编译错误，
// 诊断原文记 README；交付版 contracts-page.ts 仅改 injectMutation(() => ({...})) 工厂形态。
import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { injectMutation, injectQuery, QueryClient } from '@tanstack/angular-query';
import { firstValueFrom } from 'rxjs';
import { FilterStore } from '../../state/filter.store';
import { Contract, CreateContract } from './contract.model';

@Component({
  selector: 'app-contracts-page',
  imports: [],
  templateUrl: './contracts-page.html',
})
export class ContractsPage {
  private readonly http = inject(HttpClient);
  private readonly queryClient = inject(QueryClient);
  readonly filter = inject(FilterStore);

  readonly contracts = injectQuery(() => ({
    queryKey: ['contracts', this.filter.keyword()],
    queryFn: () =>
      firstValueFrom(
        this.http.get<Contract[]>('/api/contracts', { params: { q: this.filter.keyword() } }),
      ),
  }));

  readonly addContract = injectMutation({
    mutationFn: (dto: CreateContract) =>
      firstValueFrom(this.http.post<Contract>('/api/contracts', dto)),
    onSuccess: () => this.queryClient.invalidateQueries({ queryKey: ['contracts'] }),
  });

  onSearch(event: Event): void {
    this.filter.setKeyword((event.target as HTMLInputElement).value);
  }

  submit(name: string): void {
    if (!name.trim()) return;
    this.addContract.mutate({ name: name.trim() });
  }
}
