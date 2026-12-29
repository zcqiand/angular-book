import { TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AppComponent } from './app.component';
import { TaskListComponent } from './task-list/task-list.component';
import { TaskForm } from './task-form/task-form';

describe('AppComponent', () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [CommonModule, FormsModule, TaskListComponent, TaskForm, AppComponent]
}));

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'ngmodule-migration-demo'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('ngmodule-migration-demo');
  });

  it('should render task form and task list', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('ngmodule-migration-demo');
    expect(compiled.querySelector('app-task-form')).toBeTruthy();
    expect(compiled.querySelector('app-task-list')).toBeTruthy();
  });
});
