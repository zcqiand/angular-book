import { TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { TaskListComponent } from './task-list.component';

describe('TaskListComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [CommonModule, TaskListComponent],
}).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(TaskListComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders initial tasks with *ngFor', () => {
    const fixture = TestBed.createComponent(TaskListComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const items = compiled.querySelectorAll('li');
    expect(items.length).toBe(3);
    expect(compiled.textContent).toContain('盘点 NgModule 特征');
  });
});
