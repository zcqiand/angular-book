import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

providers: [
  provideRouter(routes),
  provideClientHydration(withEventReplay()),
],