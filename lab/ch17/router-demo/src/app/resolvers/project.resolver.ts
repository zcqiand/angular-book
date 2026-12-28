import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ProjectService } from '../services/project.service';
import { Project } from '../services/project.service';

export const projectResolver: ResolveFn<Project> = (route) =>
  firstValueFrom(inject(ProjectService).getById(route.paramMap.get('projectId') ?? ''));
