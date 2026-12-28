import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { EmployeeCard } from './app/employee-card';

bootstrapApplication(EmployeeCard, appConfig)
  .catch((err) => console.error(err));
