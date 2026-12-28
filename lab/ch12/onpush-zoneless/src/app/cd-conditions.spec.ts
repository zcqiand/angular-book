import {
  ApplicationRef,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
} from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { BehaviorSubject } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { ListOnpush } from './list-onpush/list-onpush';

@Component({
  selector: 'app-async-host',
  template: '<p>{{ value$ | async }}</p>',
  imports: [AsyncPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class AsyncHost {
  readonly value$ = new BehaviorSubject<string>('a');
}

@Component({
  selector: 'app-mfc-host',
  template: '<p>{{ text }}</p>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class MarkForCheckHost {
  text = 'initial';
  constructor(readonly cdr: ChangeDetectorRef) {}

  notify(): void {
    this.text = 'changed';
    this.cdr.markForCheck();
  }

  silent(): void {
    this.text = 'silent-change';
  }
}

@Component({
  selector: 'app-timer-host',
  template: '<p>{{ text }}</p>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TimerHost {
  text = 'initial';
  constructor() {
    setTimeout(() => {
      this.text = 'timer-changed';
    }, 10);
  }
}

@Component({
  selector: 'app-default-host',
  template: '<p>{{ text }}</p>',
})
class DefaultHost {
  text = 'initial';
  constructor(readonly cdr: ChangeDetectorRef) {
    setTimeout(() => {
      this.text = 'timer-changed';
    }, 10);
  }
}

@Component({
  selector: 'app-promise-host',
  template: '<p>{{ text }}</p>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class PromiseHost {
  text = 'initial';
  constructor() {
    Promise.resolve().then(() => {
      this.text = 'promise-changed';
    });
  }
}

describe('表 12-1 触发条件逐条实测（条件 2 见 list-onpush.spec.ts，条件 1/3 见各自 spec）', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({}).compileComponents();
  });

  it('条件 4：AsyncPipe 新值申请检查，检查后视图刷新', () => {
    const fixture = TestBed.createComponent(AsyncHost);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('a');

    fixture.componentInstance.value$.next('b');
    expect(fixture.nativeElement.textContent).toContain('a'); // 尚无检查，视图不动

    fixture.detectChanges(); // 检查执行：async pipe 已申请
    expect(fixture.nativeElement.textContent).toContain('b');
  });

  it('条件 5：显式 markForCheck() 推动检查，视图刷新', () => {
    const fixture = TestBed.createComponent(MarkForCheckHost);
    fixture.detectChanges();
    fixture.componentInstance.notify();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('changed');
  });

  it('条件 5 对照：普通字段改动未 markForCheck 时 OnPush 检查跳过', () => {
    const fixture = TestBed.createComponent(MarkForCheckHost);
    fixture.detectChanges();
    fixture.componentInstance.silent();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('initial');
  });

  it('条件 6：定时器回调修改普通字段不触发检查——字段已改、OnPush 视图不动', async () => {
    const fixture = TestBed.createComponent(TimerHost);
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 50)); // 等定时器回调真实执行
    expect(fixture.nativeElement.textContent).toContain('initial'); // 无通知出口，视图不动
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('initial'); // OnPush 未被标记，检查也跳过
  });

  it('条件 6 对照：默认策略组件定时器改字段后视图同样不动；手动检查轮次也不刷新（zoneless 实测），markForCheck 后才刷新', async () => {
    const fixture = TestBed.createComponent(DefaultHost);
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 50));
    expect(fixture.nativeElement.textContent).toContain('initial'); // 定时器本身不安排检查
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('initial'); // zoneless：手动检查轮次只抵达被标记待检查的组件
    fixture.componentInstance.cdr.markForCheck();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('timer-changed');
  });

  it('条件 7：异步回调修改非信号字段不触发检查', async () => {
    const fixture = TestBed.createComponent(PromiseHost);
    fixture.detectChanges();
    await Promise.resolve(); // 微任务冲刷
    await Promise.resolve();
    expect(fixture.nativeElement.textContent).toContain('initial');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('initial');
  });

  it('fixture.detectChanges() 与 ApplicationRef.tick() 等价：都能完成信号写入后的视图刷新', () => {
    const fixture = TestBed.createComponent(ListOnpush);
    fixture.detectChanges();
    fixture.componentInstance.keyword.set('转子'); // 信号写入：显式通知
    TestBed.inject(ApplicationRef).tick(); // 不用 detectChanges，走应用级 tick
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('离心转子');
    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('光学镜头');
  });
});
