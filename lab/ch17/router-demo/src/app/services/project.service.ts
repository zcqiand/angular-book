import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';

export interface Project {
  id: string;
  name: string;
}

// 本地 mock 数据支撑，无真实后端（与第 16 章纪律同源：错误用 mock 数据，不虚构后端错误码）。
const MOCK_PROJECTS: Project[] = [
  { id: '42', name: '演示项目 42' },
  { id: '43', name: '演示项目 43' },
];

@Injectable({ providedIn: 'root' })
export class ProjectService {
  // getById 返回 Observable 供 Resolver 以 firstValueFrom 预取；
  // 参数缺失（空串）时服务层校验并报错，预取失败进入导航错误路径（17.6 口径）。
  getById(projectId: string): Observable<Project> {
    if (!projectId) {
      return throwError(() => new Error('projectId 缺失：服务层校验未通过'));
    }
    const found = MOCK_PROJECTS.find((p) => p.id === projectId);
    if (found) {
      return of(found);
    }
    // mock 数据未收录的地址返回占位项目（不抛错）；取不到即抛错的变体见 17.9 练习 3
    return of({ id: projectId, name: `演示项目 ${projectId}（mock 占位）` });
  }
}
