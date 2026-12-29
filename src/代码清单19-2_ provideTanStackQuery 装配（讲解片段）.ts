import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query';

bootstrapApplication(App, {
  providers: [
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
    provideTanStackQuery(new QueryClient()),
  ],
});