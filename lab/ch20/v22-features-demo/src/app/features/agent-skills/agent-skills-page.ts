import { Component } from '@angular/core';
import manifest from './skills-manifest.json';

@Component({
  selector: 'app-agent-skills-page',
  imports: [],
  templateUrl: './agent-skills-page.html',
})
export class AgentSkillsPage {
  readonly manifest = manifest;
}
