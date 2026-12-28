import { Component, input } from '@angular/core';
import { Project } from '../../services/project.service';

// 与清单 17-12 同一写法：withComponentInputBinding 下 resolve 键名与输入名对号入座
@Component({
  selector: 'app-project-page',
  template: `
    @if (project(); as p) {
      <h2>项目详情</h2>
      <p data-testid="project-detail">项目 {{ p.id }}：{{ p.name }}</p>
    } @else {
      <p data-testid="project-empty">预取结果缺席</p>
    }
  `,
})
export class ProjectPage {
  project = input<Project>();
}
