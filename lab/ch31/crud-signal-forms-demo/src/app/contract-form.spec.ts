import { TestBed } from '@angular/core/testing';
import { submit } from '@angular/forms/signals';
import { ContractFormComponent } from './contract-form';

describe('ContractForm（lab/ch31 实测：清单 31-11/31-12/31-13 口径）', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContractFormComponent],
    }).compileComponents();
  });

  function setup() {
    const fixture = TestBed.createComponent(ContractFormComponent);
    const comp = fixture.componentInstance;
    fixture.detectChanges();
    return { fixture, comp, el: fixture.nativeElement as HTMLElement };
  }

  it('装配：form() 建模 + [formRoot] 装配，input 与 select 渲染就位', () => {
    const { comp, el } = setup();
    expect(comp.contractForm).toBeTruthy();
    expect(comp.model().status).toBe('active');
    expect(el.querySelector('form')).not.toBeNull();
    expect(el.querySelector('input[appformfield], input')).not.toBeNull();
    expect(el.querySelector('select')).not.toBeNull();
    // 6 条 required + 1 条 maxLength 全部挂在 schema（清单 31-11 逐条口径）
    expect(comp.contractForm.contractCode().invalid()).toBe(true);
    expect(comp.contractForm.clientUnit().invalid()).toBe(true);
    expect(comp.contractForm.projectName().invalid()).toBe(true);
    expect(comp.contractForm.constructionUnit().invalid()).toBe(true);
    expect(comp.contractForm.witnessUnit().invalid()).toBe(true);
    expect(comp.contractForm.witness().invalid()).toBe(true);
    // 可选字段不挂规则：空值也有效
    expect(comp.contractForm.witnessPhone().invalid()).toBe(false);
    expect(comp.contractForm.inspectionSpecialtyCode().invalid()).toBe(false);
  });

  it('无效提交不执行：action 不被调用、submit() 返回 false，6 个必填字段全部标记已触碰', async () => {
    const { comp } = setup();
    let actionRan = false;
    // 清单 31-11 的 form() 未挂 action（对照工程只验校验面）；NG01915 口径下
    // submit() 第二参可传临时 action——正好用来断言「无效时 action 不执行」。
    const ok = await submit(comp.contractForm, async () => {
      actionRan = true;
    });
    expect(ok).toBe(false);
    expect(actionRan).toBe(false); // 无效提交：action 未执行（31.7 行为对照句）
    expect(comp.contractForm.contractCode().touched()).toBe(true);
    expect(comp.contractForm.clientUnit().touched()).toBe(true);
    expect(comp.contractForm.projectName().touched()).toBe(true);
    expect(comp.contractForm.constructionUnit().touched()).toBe(true);
    expect(comp.contractForm.witnessUnit().touched()).toBe(true);
    expect(comp.contractForm.witness().touched()).toBe(true);
  });

  it('必填回显条数：6 条 required 文案逐字浮现（31.7「6 条必填文案同时浮现」句）', () => {
    const { comp, fixture, el } = setup();
    comp.contractForm().markAsTouched(); // 根节点级联（ch016 判例口径）
    fixture.detectChanges();
    // 程序化侧：6 个必填字段各出 1 条 required，文案与 schema 逐字一致
    const expected = [
      [comp.contractForm.contractCode(), '合同编号必填'],
      [comp.contractForm.clientUnit(), '委托单位必填'],
      [comp.contractForm.projectName(), '项目名称必填'],
      [comp.contractForm.constructionUnit(), '施工单位必填'],
      [comp.contractForm.witnessUnit(), '见证单位必填'],
      [comp.contractForm.witness(), '见证人必填'],
    ] as const;
    let requiredCount = 0;
    for (const [field, message] of expected) {
      expect(field.invalid()).toBe(true);
      expect(field.errors().length).toBe(1);
      expect(field.errors()[0].kind).toBe('required');
      expect(field.errors()[0].message).toBe(message);
      requiredCount += 1;
    }
    expect(requiredCount).toBe(6);
    // DOM 侧：模板按清单 31-12 只绑 contractCode 一个必填字段（其余 15 字段同形省略），
    // span.err 出 1 条「合同编号必填」
    const errs = el.querySelectorAll('span.err');
    expect(errs.length).toBe(1);
    expect(errs[0].textContent).toBe('合同编号必填');
  });

  it('maxLength 触发：33 字符报错、32 字符放过，错误经 touched 链路回显（清单 31-11 第 7 条规则）', () => {
    const { comp, fixture, el } = setup();
    comp.contractForm.contractCode().value.set('C'.repeat(33));
    comp.contractForm.contractCode().markAsTouched();
    fixture.detectChanges();
    expect(comp.contractForm.contractCode().invalid()).toBe(true);
    expect(comp.contractForm.contractCode().errors()[0].kind).toBe('maxLength');
    expect(comp.contractForm.contractCode().errors()[0].message).toBe('合同编号最多 32 个字符');
    expect(el.querySelectorAll('span.err').length).toBe(1);
    expect(el.textContent).toContain('合同编号最多 32 个字符');
    // 边界：恰好 32 字符，maxLength 放过（仅剩 required 已由值满足）
    comp.contractForm.contractCode().value.set('C'.repeat(32));
    fixture.detectChanges();
    expect(comp.contractForm.contractCode().invalid()).toBe(false);
    expect(comp.contractForm.contractCode().errors().length).toBe(0);
    expect(el.querySelectorAll('span.err').length).toBe(0);
  });
});
