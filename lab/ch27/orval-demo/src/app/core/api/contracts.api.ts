import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Contract {
  id: number;
  name: string;
  amount: number;
  signedAt: string;
}

export interface ContractPage {
  items: Contract[];
  total: number;
}

@Injectable({ providedIn: 'root' })
export class ContractsApi {
  private readonly http = inject(HttpClient);

  list(page: number, pageSize: number): Observable<ContractPage> {
    return this.http.get<ContractPage>('/api/contracts', {
      params: { page, pageSize },
    });
  }

  detail(id: number): Observable<Contract> {
    return this.http.get<Contract>(`/api/contracts/${id}`);
  }
}
