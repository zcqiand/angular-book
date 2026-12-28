import { Injectable } from '@angular/core';
import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiEndpoint {
  // 构建期定值：打进包的是哪份环境文件，baseUrl 就是哪份取值
  readonly baseUrl = environment.apiBaseUrl;
}
