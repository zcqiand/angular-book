import { TestBed } from '@angular/core/testing';
import { ProfileCard } from './profile-card/profile-card';
import { EventInput } from './event-input/event-input';
import { NullableUser } from './nullable-user/nullable-user';

describe('ProfileCard（修复后）', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileCard],
    }).compileComponents();
  });

  it('userName 由 name 派生（computed）', () => {
    const fixture = TestBed.createComponent(ProfileCard);
    const comp = fixture.componentInstance;
    comp.name.set('张三');
    expect(comp.userName()).toBe('张三');
  });
});

describe('EventInput（修复后）', () => {
  it('onInput 接收 Event，target 非输入框时不抛错不取值', () => {
    const fixture = TestBed.createComponent(EventInput);
    expect(() => fixture.componentInstance.onInput(new Event('input'))).not.toThrow();
  });
});

describe('NullableUser（修复后）', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NullableUser],
    }).compileComponents();
  });

  it('user 为 null 时 displayName 投影出「访客」', () => {
    const fixture = TestBed.createComponent(NullableUser);
    fixture.componentRef.setInput('user', null);
    expect(fixture.componentInstance.displayName()).toBe('访客');
  });

  it('user 非空时 displayName 取 name', () => {
    const fixture = TestBed.createComponent(NullableUser);
    fixture.componentRef.setInput('user', { id: 1, name: '李四' });
    expect(fixture.componentInstance.displayName()).toBe('李四');
  });

  it('isUser 类型守卫：true 分支内收窄为 User', () => {
    const fixture = TestBed.createComponent(NullableUser);
    const comp = fixture.componentInstance;
    expect(comp.isUser({ id: 2, name: '王五' })).toBe(true);
    expect(comp.isUser(null)).toBe(false);
  });
});
