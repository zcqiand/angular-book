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

  readonly addContract = injectMutation(() => ({
    mutationFn: (dto: CreateContract) =>
      firstValueFrom(this.http.post<Contract>('/api/contracts', dto)),
    onSuccess: () => this.queryClient.invalidateQueries({ queryKey: ['contracts'] }),
  }));

  onSearch(event: Event): void {
    this.filter.setKeyword((event.target as HTMLInputElement).value);
  }

  submit(name: string): void {
    if (!name.trim()) return;
    this.addContract.mutate({ name: name.trim() });
  }
}
