import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { firstValueFrom } from 'rxjs';

export const projectResolver: ResolveFn<Project> = (route) =>
  firstValueFrom(inject(ProjectService).getById(route.paramMap.get('projectId') ?? ''));