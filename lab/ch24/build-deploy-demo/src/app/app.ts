import { Component, inject } from '@angular/core';
import { ApiEndpoint } from './api-endpoint';
import { RuntimeConfig } from './runtime-config';

@Component({
  selector: 'app-root',
  template: `
    <h1>build-deploy-demo</h1>
    <p>构建期 apiBaseUrl：{{ api.baseUrl }}</p>
    <p>运行期 apiBaseUrl：{{ runtime.apiBaseUrl() }}</p>
    <p>featureFlags.newCheckout：{{ runtime.featureFlags()['newCheckout'] }}</p>
  `,
})
export class App {
  readonly api = inject(ApiEndpoint);
  readonly runtime = inject(RuntimeConfig);
}
