import { injectQuery } from '@tanstack/angular-query';
import { firstValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';

export class ContractsPage {
  private readonly http = inject(HttpClient);
  readonly filter = inject(FilterStore);

  readonly contracts = injectQuery(() => ({
    queryKey: ['contracts', this.filter.keyword()],
    queryFn: () =>
      firstValueFrom(
        this.http.get<Contract[]>('/api/contracts', { params: { q: this.filter.keyword() } }),
      ),
  }));
}