import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  debounce,
  disabled,
  form,
  FormField,
  readonly,
  required,
  submit,
  validateHttp,
} from '@angular/forms/signals';
import { RegisterForm } from './register-form';
import { checkUsernameResponse } from './mock-users';
import { mockApiInterceptor } from './mock-api.interceptor';

const INITIAL = { username: '', email: '', accountType: 'personal', companyName: '' };

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

describe('RegisterForm（lab/ch16 实测）', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterForm],
      providers: [provideHttpClient(withInterceptors([mockApiInterceptor]))],
    }).compileComponents();
  });

  function setup() {
    const fixture = TestBed.createComponent(RegisterForm);
    const comp = fixture.componentInstance;
    fixture.detectChanges();
    return { fixture, comp, el: fixture.nativeElement as HTMLElement };
  }

  it('创建组件并装配模板（formField/formRoot 绑定就位）', () => {
    const { comp, fixture, el } = setup();
    expect(comp.profileForm).toBeTruthy();
    expect(el.querySelector('form.register')).not.toBeNull();
    expect(el.querySelectorAll('input').length).toBe(2); // 用户名/邮箱（个人态下企业名称不渲染）
    expect(el.querySelector('select')).not.toBeNull();
    comp.profileForm.accountType().value.set('company');
    fixture.detectChanges();
    expect(el.querySelectorAll('input').length).toBe(3); // 企业名称字段随 hidden() 出现
  });

  it('同步校验：minLength 错误经 touched+invalid+errors 链路回显（清单 16-4 口径）', () => {
    const { comp, fixture, el } = setup();
    comp.profileForm.username().value.set('ab');
    comp.profileForm.username().markAsTouched();
    fixture.detectChanges();
    expect(comp.profileForm.username().invalid()).toBe(true);
    expect(comp.profileForm.username().errors().length).toBeGreaterThan(0);
    expect(el.textContent).toContain('用户名至少 3 个字符');
    // 提交按钮在无效态禁用
    const btn = el.querySelector('button[type=submit]') as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
  });

  it('markAsTouched() 根节点调用默认级联全部子字段（16.4「默认级联」句）', () => {
    const { comp } = setup();
    comp.profileForm().markAsTouched();
    expect(comp.profileForm.username().touched()).toBe(true);
    expect(comp.profileForm.email().touched()).toBe(true);
    expect(comp.profileForm.accountType().touched()).toBe(true);
  });

  it('hidden() 条件字段：个人态隐藏不参与校验，企业态出现且必填；隐藏值保留在模型（16.5 口径）', async () => {
    const { comp } = setup();
    const { profileForm } = comp;
    // 其余字段先置有效，隔离出「企业名称隐藏不影响父表单」这一变量
    profileForm.username().value.set('userok');
    await vi.waitFor(() => expect(profileForm.username().pending()).toBe(false), {
      timeout: 5000,
      interval: 50,
    });
    profileForm.email().value.set('user@test.dev');
    // 默认 personal：企业名称隐藏，空值不阻塞表单
    expect(profileForm.companyName().hidden()).toBe(true);
    expect(profileForm.companyName().invalid()).toBe(false);
    expect(profileForm().valid()).toBe(true);
    // 企业态：字段出现，required 生效
    profileForm.accountType().value.set('company');
    expect(profileForm.companyName().hidden()).toBe(false);
    expect(profileForm.companyName().invalid()).toBe(true);
    expect(profileForm.companyName().errors()[0].kind).toBe('required');
    // 输入企业名称后隐藏值保留：切回 personal 再切回企业，值仍在
    profileForm.companyName().value.set('某科技');
    profileForm.accountType().value.set('personal');
    expect(profileForm.companyName().hidden()).toBe(true);
    expect(comp.model().companyName).toBe('某科技');
    profileForm.accountType().value.set('company');
    expect(profileForm.companyName().value()).toBe('某科技');
  });

  it('pending 三态：校验中 valid()=false 且 invalid()=false 且 errors()=[]，按钮短暂禁用（16.6 口径）', async () => {
    const { comp, fixture, el } = setup();
    const username = comp.profileForm.username();
    username.value.set('admin'); // 占用名单内，同步规则通过后进入异步校验
    // 防抖 300ms 内同步有效；进入请求在途窗口（300~900ms）断言三态
    await sleep(450); // 防抖 300ms 已过、600ms mock 延迟未到：请求在途窗口
    fixture.detectChanges();
    expect(username.pending()).toBe(true); // 450ms 落在 300~900ms 在途窗口内
    expect(username.valid()).toBe(false);
    expect(username.invalid()).toBe(false);
    expect(username.errors().length).toBe(0);
    const btn = el.querySelector('button[type=submit]') as HTMLButtonElement;
    expect(btn.disabled).toBe(true); // [disabled]="!profileForm().valid()" 在校验中短暂禁用
    // 回执落地：占用错误出现
    await vi.waitFor(
      () => expect(username.pending()).toBe(false),
      { timeout: 5000, interval: 50 },
    );
    expect(username.invalid()).toBe(true);
    expect(username.errors()[0].kind).toBe('usernameTaken');
    // message 内插取当前值：value() 解包信号后拼入文案（`${value}` 直插的是 Signal 本体，类型不过）
    expect(username.errors()[0].message).toBe('用户名 admin 已被占用');
  });

  it('异步校验取消/改发：请求在途时改值，旧回执不落地（16.6「请求的取消由框架负责」）', async () => {
    const { comp } = setup();
    const username = comp.profileForm.username();
    username.value.set('admin'); // 第一发：将回执占用
    await sleep(450); // 进入在途窗口
    username.value.set('userok'); // 第二发：非占用
    await vi.waitFor(
      () => expect(username.pending()).toBe(false),
      { timeout: 6000, interval: 50 },
    );
    await sleep(100); // 留出旧回执若未取消时的落地窗口
    expect(username.invalid()).toBe(false);
    expect(username.errors().length).toBe(0);
  });

  it('提交闭环：有效提交走 action、成功复位回填（16.7 口径）', async () => {
    const { comp } = setup();
    const { profileForm } = comp;
    profileForm.username().value.set('userok');
    await vi.waitFor(() => expect(profileForm.username().pending()).toBe(false), {
      timeout: 5000,
      interval: 50,
    });
    profileForm.email().value.set('user@test.dev');
    expect(profileForm().valid()).toBe(true);
    const ok = await submit(profileForm);
    expect(ok).toBe(true);
    await vi.waitFor(() => expect(comp.succeeded()).toBe(true), { timeout: 3000, interval: 50 });
    // reset 回填初始值
    expect(comp.model()).toEqual(INITIAL);
    expect(profileForm.username().value()).toBe('');
  });

  it('提交失败分支：mock 冲突文案回显 serverError，不复位（16.7/16-9 口径）', async () => {
    const { comp } = setup();
    const { profileForm } = comp;
    profileForm.username().value.set('fail'); // mock 保存冲突名，非占用名单
    await vi.waitFor(() => expect(profileForm.username().pending()).toBe(false), {
      timeout: 5000,
      interval: 50,
    });
    profileForm.email().value.set('fail@test.dev');
    const ok = await submit(profileForm);
    expect(ok).toBe(true);
    await vi.waitFor(() => expect(comp.serverError()).not.toBe(''), {
      timeout: 3000,
      interval: 50,
    });
    expect(comp.serverError()).toContain('保存失败');
    expect(comp.succeeded()).toBe(false);
    expect(comp.model().username).toBe('fail'); // 失败分支不复位
  });

  it('无效提交：action 不执行，全部字段标记已触碰（16.7「action 执行前先标记触碰」）', async () => {
    const { comp } = setup();
    const ok = await submit(comp.profileForm);
    expect(ok).toBe(false);
    expect(comp.serverError()).toBe('');
    expect(comp.succeeded()).toBe(false);
    expect(comp.profileForm.username().touched()).toBe(true);
    expect(comp.profileForm.email().touched()).toBe(true);
  });

  it('reset()：清 touched/dirty 并按传入值回填（16.7「复位回填」句）', () => {
    const { comp } = setup();
    const { profileForm } = comp;
    profileForm.username().value.set('ab');
    profileForm.username().markAsTouched();
    profileForm.username().markAsDirty(); // 程序化 value.set 不置 dirty，dirty 走控件路径（markAsDirty 显式置位）
    expect(profileForm.username().dirty()).toBe(true);
    expect(profileForm.username().touched()).toBe(true);
    profileForm().reset({ ...INITIAL });
    expect(comp.model()).toEqual(INITIAL);
    expect(profileForm.username().touched()).toBe(false);
    expect(profileForm.username().dirty()).toBe(false);
    expect(profileForm.username().invalid()).toBe(true); // 回填空值后 required 重新生效
    expect(profileForm.username().errors()[0].kind).toBe('required');
  });

  it('debounce(path, "blur")：输入途中不打接口，失焦才提交校验（16.6 取值形态句）', async () => {
    @Component({
      imports: [FormField],
      template: '<input [formField]="f.username" />',
    })
    class BlurHost {
      readonly model = signal({ username: '' });
      readonly f = form(this.model, (p) => {
        validateHttp(p.username, {
          request: ({ value }) =>
            value() ? `api/mock-users/check?username=${encodeURIComponent(value())}` : undefined,
          onSuccess: (resp) =>
            checkUsernameResponse(resp).taken ? { kind: 'usernameTaken' } : null,
          onError: () => null, // 22.3 必填项（与 register-form.ts 适配一致）
        });
        debounce(p.username, 'blur');
      });
    }
    TestBed.configureTestingModule({ imports: [BlurHost] });
    const fixture = TestBed.createComponent(BlurHost);
    fixture.detectChanges();
    const host = fixture.componentInstance;
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    // 输入途中：键入不触发校验
    input.value = 'admin';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await sleep(400);
    expect(host.f.username().pending()).toBe(false);
    expect(host.f.username().errors().length).toBe(0);
    // 失焦提交：blur 后值落地，异步校验开跑
    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    await vi.waitFor(() => expect(host.f.username().pending()).toBe(false), {
      timeout: 5000,
      interval: 50,
    });
    expect(host.f.username().value()).toBe('admin');
    expect(host.f.username().invalid()).toBe(true);
    expect(host.f.username().errors()[0].kind).toBe('usernameTaken');
  });

  it('disabled()/readonly() 同族：禁用字段不参与校验（16.5 同族句）', () => {
    @Component({ template: '' })
    class DisabledHost {
      readonly model = signal({ username: '', company: '' });
      readonly f = form(this.model, (p) => {
        required(p.company, { message: '企业名称必填' });
        disabled(p.company, { when: ({ valueOf }) => valueOf(p.username) === 'skip' });
      });
    }
    TestBed.configureTestingModule({ imports: [DisabledHost] });
    const fixture = TestBed.createComponent(DisabledHost);
    const host = fixture.componentInstance;
    expect(host.f.company().disabled()).toBe(false); // when 不满足时不禁用
    host.f.username().value.set('skip');
    expect(host.f.company().disabled()).toBe(true);
    expect(host.f.company().invalid()).toBe(false);
    expect(host.f().valid()).toBe(true); // 禁用字段不阻塞父表单
  });

  it('request 返回 undefined 跳过校验：清空用户名后无新请求发起（16.6 口径）', async () => {
    const { comp } = setup();
    const username = comp.profileForm.username();
    username.value.set('userok');
    await vi.waitFor(() => expect(username.pending()).toBe(false), { timeout: 5000, interval: 50 });
    username.value.set(''); // 空值：request 应返回 undefined，跳过本次校验
    await sleep(450); // 若误发请求，此刻已过 300ms 防抖、处于 600ms 在途窗口
    expect(username.pending()).toBe(false); // 未发起请求
    expect(username.invalid()).toBe(true); // 空值交回给 required
    expect(username.errors()[0].kind).toBe('required');
  });

  it('readonly() 同族：只读态随 when 重算（16.5 同族句）', () => {
    @Component({ template: '' })
    class ReadonlyHost {
      readonly model = signal({ username: '', company: '' });
      readonly f = form(this.model, (p) => {
        readonly(p.company, { when: ({ valueOf }) => valueOf(p.username) === 'lock' });
      });
    }
    TestBed.configureTestingModule({ imports: [ReadonlyHost] });
    const fixture = TestBed.createComponent(ReadonlyHost);
    const host = fixture.componentInstance;
    expect(host.f.company().readonly()).toBe(false);
    host.f.username().value.set('lock');
    expect(host.f.company().readonly()).toBe(true);
  });
});
