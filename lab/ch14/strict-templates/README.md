# lab/ch14/strict-templates — strictTemplates 实测工程（Angular 22.3.4）

用途：第 14 章「TypeScript 与 Angular 集成」三个典型模板类型错误的实测复现工程。
生成方式：`npx @angular/cli@22 new strict-templates --defaults --skip-git --style css`（standalone，测试 builder=`@angular/build:unit-test`）。

实测环境（2026-12-28，本机）：

- Node v24.15.0 / npm 11.12.1
- @angular/core 22.3.4、@angular/cli 与 @angular/build ^22.3.2（package-lock 实装）
- TypeScript ~6.0.2、vitest 5.1.2（CLI 生成口径：ng new 直接带 vitest + jsdom，`test: ng test`）
- CLI 生成的 `tsconfig.json` 实测要点见下文「表 14-1 CLI 默认值实测」

## 目录结构

```text
src/app/
├── app.ts                     # 装配页（对应正文清单 14-10，imports 三案例修复后版本）
├── app.html                   # 三案例挂载（nullable-user 绑定 contracts 字面量数组）
├── profile-card/
│   ├── profile-card.ts/.html       # 修复后（补 computed userName）
│   └── profile-card.broken.ts/.html  # 修复前（类上无 userName，模板写 {{ userName() }}）
├── event-input/
│   ├── event-input.ts/.html        # 修复后（模板传 $event，方法标注 Event + instanceof 收窄，即 14.4 节修法二）
│   └── event-input.broken.ts/.html   # 修复前（<input (input)="onInput($event.target.value)" />）
├── nullable-user/
│   ├── nullable-user.ts/.html      # 修复后（@if (user(); as u) 收窄 + computed displayName + isUser 类型守卫 + contracts 严格类型输入）
│   └── nullable-user.broken.ts/.html # 修复前（{{ user().name }} 直接取可空值）
├── app.spec.ts / cases.spec.ts     # vitest 单测（7 条）
```

修复前（`.broken.ts`）与修复后两版**并存于工程内**。交付形态（复现第 3 步）下，`tsconfig.app.json` 的 `exclude` 含 `"src/app/**/*.broken.ts"`，把修复前版本排除出编译；复现第 1/2 步时把该行从 `exclude` 中临时移除即可让修复前版本进入编译。

## 复现步骤（先关后开再修——2026-12-28 实测记录）

**重要前提（本版本口径）**：Angular 22.3 中 `strictTemplates` **默认即开启**。compiler-cli 22.3.4 源码（`node_modules/@angular/compiler-cli/bundles/chunk-MLPQP3EH.js` 第 4653-4657 行）：

```js
/**
 * strictTemplate is `true` by default.
 * Explicit opt-out is required to disable strictness
 */
get strictTemplates() {
  return this.options.strictTemplates !== false;
}
```

即：tsconfig 里**不写** `strictTemplates` 等价于开启；要关闭必须显式写 `"strictTemplates": false`。正文「打开开关」的叙事在本版本应改为「显式写 true / 依赖默认值均开启，显式写 false 才关闭」。

### 第 1 步：显式关闭 strictTemplates，修复前版本在编译内

配置：`tsconfig.json` → `compilerOptions.strict: true`（本章显式补充，见下）+ `angularCompilerOptions.strictTemplates: false`；`tsconfig.app.json` exclude 暂不含 broken。

实测结果：`npm run build` **EXIT=1，并非静默**。仍报出 2 个错误（与开启状态完全相同的两条）：

```text
X [ERROR] TS2531: Object is possibly 'null'. [plugin angular-compiler]

    D:/.../src/app/nullable-user/nullable-user.broken.html:1:18:
      1 │ <p>当前用户：{{ user().name }}</p>
        ╵         ~~~~

  Error occurs in the template of component NullableUser.

    D:/.../src/app/nullable-user/nullable-user.broken.ts:10:15:
      10 │   templateUrl: './nullable-user.broken.html',
         ╵                ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~


X [ERROR] TS2339: Property 'userName' does not exist on type 'ProfileCard'. [plugin angular-compiler]

    D:/.../src/app/profile-card/profile-card.broken.html:1:9:
      1 │ <p>姓名：{{ userName() }}</p>
        ╵      ~~~~~~

  Error occurs in the template of component ProfileCard.

    D:/.../src/app/profile-card/profile-card.broken.ts:5:15:
      5 │   templateUrl: './profile-card.broken.html',
        ╵                ~~~~~~~~~~~~~~~~~~~~
```

（路径前缀均为本工程 src/app/ 下对应文件；`D:/...` 为省略写法，原始输出含完整绝对路径。）

补充实测（4 种配置组合交叉验证，均清过 `.angular` 缓存）：

| # | compilerOptions.strict | angularCompilerOptions.strictTemplates | 结果 |
| - | ---------------------- | -------------------------------------- | ---- |
| A0 | 无（纯 CLI 默认） | 未写（=默认开） | EXIT=1，TS2531 + TS2339 |
| A′ | true | false（根 tsconfig） | EXIT=1，TS2531 + TS2339 |
| A″ | true | false（app tsconfig 直写） | EXIT=1，TS2531 + TS2339 |
| B | true | true | EXIT=1，TS2531 + TS2339 |

结论：**Angular 22.3 的基础模板检查常开，`{{ userName() }}` 成员缺失（TS2339）与 `user().name` 可空取值（TS2531）这两类错误无法通过关闭 strictTemplates 规避**。「关闭即静默」在本版本不成立，正文第 1 步叙事需重写。

### 第 2 步：开启 strictTemplates（显式 true），修复前版本在编译内

实测结果：EXIT=1，错误与第 1 步完全一致（TS2531 + TS2339，原文见上）。即对这三个案例，开/关在该版本下输出无差异。

**错误二（$event.target.value）专项实测（strictDomEventTypes 口径）**：

- `<input (input)="onInput($event.target.value)" />`（正文原版场景，void 元素）：开启状态下**不报错**。
- 机制：compiler 20.2 起 `allowDomEventAssertion`（core >= 20.2.0）对 void 元素的事件在 TCB 内部插入 `assertType<typeof target>($event.target)` 收窄（`node_modules/@angular/compiler/fesm2022/compiler.mjs` 第 28703 行），`$event.target` 已被收窄为元素类型，`.value` 合法。
- 探针 1：改为非 void 元素 `<div (click)="onInput($event.target.value)">` —— **仍不报错**。
- 探针 2：`<div (click)="onInput($event.target)">`（target 直传 `value: string` 形参）—— **仍不报错**（EventTarget | null 并未作为不可赋值类型报出，DOM 事件处理器表达式在本版本实际无强类型约束）。

结论：**strictDomEventTypes 对 `(input)` 事件（乃至 DOM 事件处理器表达式）在 Angular 22.3 不产生诊断，错误二按正文场景不可复现**。正文错误二需要改场景或改为「历史版本行为」叙述（如以 20.2 前版本为口径），或改用输出事件/自定义事件等仍有诊断的场景重写。

### 第 2.5 步：正文修法一的模板写法实测（清单 14-5）

正文修法一 `<input (input)="onInput(($event.target as HTMLInputElement).value)" />` 在本工程实测 **NG5002 解析错误**（模板表达式不支持 TypeScript `as` 断言）：

```text
X [ERROR] NG5002: Parser Error: Missing closing parentheses at column 24 in [onInput(($event.target as HTMLInputElement).value)] in D:\...\src\app\event-input\event-input.html@0:16 [plugin angular-compiler]

    D:/.../src/app/event-input/event-input.html:1:16:
      1 │ <input (input)="onInput(($event.target as HTMLInputElement).value)" />
        ╵                 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  Error occurs in the template of component EventInput.

    D:/.../src/app/event-input/event-input.ts:5:15:
      5 │   templateUrl: './event-input.html',
        ╵                ~~~~~~~~~~~~~~~~~~~~
```

结论：**修法一的模板内 `as` 断言写法在 Angular 22.3 编译不过**。工程内修复版已改用修法二（模板传 `$event`，方法标注 `Event` 后 `instanceof HTMLInputElement` 收窄，与第 4 章标注口径一致）。若正文需保留「断言式」，可行写法是模板引用变量 `<input #inp (input)="onInput(inp.value)" />`（自动获得 HTMLInputElement 类型）或 `$any($event.target).value`，需 writer/fact-checker 裁定。

### 第 3 步：修复后（交付形态）

配置：`tsconfig.json` → `strict: true` + `strictTemplates: true`；`tsconfig.app.json` exclude 含 `"src/app/**/*.broken.ts"`（修复前版本退出编译）。

```text
> npm run build      EXIT=0

Initial chunk files | Names         |  Raw size | Estimated transfer size
main-O7IWAFTW.js    | main          | 205.42 kB |                56.28 kB
styles-5INURTSO.css | styles        |   0 bytes |                 0 bytes

                    | Initial total | 205.42 kB |                56.28 kB

Application bundle generation complete. [5.430 seconds] - 2026-12-28T09:37:12.160Z


> npm test           EXIT=0

 RUN  v5.1.2 D:/qiand-life/.../lab/ch14/strict-templates

 Test Files  2 passed (2)
      Tests  7 passed (7)
   Start at  17:37:34
   Duration  25.56s (environment 91%, transform 6%, setup 2%)
```

7 条用例：App 创建 + 三案例挂载（app.spec.ts）、ProfileCard computed 派生、EventInput Event 收窄不抛错、NullableUser displayName 双分支 + isUser 守卫（cases.spec.ts）。

### tsc --noEmit 口径复核

修复前版本在编译内（第 2 步同配置）时运行 `npx tsc --noEmit -p tsconfig.app.json`：**EXIT=0，零输出**——tsc 不检查模板，模板侧类型检查由 ng build 的 Angular 模板类型检查承担（正文 F14-2 口径在本工程复核通过）。

## 表 14-1 CLI 默认值实测回填（Angular 22.3.4 CLI 生成物）

CLI 生成的 `tsconfig.json`（本工程脚手架原始形态，ch15/component-patterns 同代生成物一致）：

```json
{
  "compileOnSave": false,
  "compilerOptions": {
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "experimentalDecorators": true,
    "importHelpers": true,
    "target": "ES2022",
    "module": "preserve"
  },
  "angularCompilerOptions": {
    "enableI18nLegacyMessageIdFormat": false,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true
  }
}
```

| 表 14-1 行 | CLI 默认值实测（22.3.4 生成器） | 开启后的行为 |
| ---------- | ------------------------------ | ------------ |
| strict | **未生成**（生成的 tsconfig 无此键，即 false） | 随 strict 开启 strictNullChecks、noImplicitAny 等，管 TS 源码 |
| strictNullChecks | 未生成（不随 CLI 带出） | null/undefined 检查，管 TS 源码 |
| noImplicitAny | 未生成（不随 CLI 带出） | 隐式 any 报错，管 TS 源码 |
| strictTemplates | **未写时默认 true**（22.3 编译器默认翻转，显式写 false 才关闭；生成的 tsconfig 也不写该键） | 模板侧严格检查（绑定/事件/守卫等全套），管模板 |

注意两点与旧版本口径的差异：①语言侧 `strict` 不再随 ng new 带出，本章 tsconfig 里的 `strict: true` 是**显式补充**而非 CLI 默认；②`strictTemplates` 默认值已翻转为 true，「打开开关」在本版本是显式声明动作而非改变行为。

## 与正文（frags-ch014）的差异申报

1. 14.2/F14-1 与表 14-1：「CLI 默认 strict=true」若正文有此意则不实——CLI 生成物无 strict（实测）；strictTemplates 默认 true（翻转）。
2. 14.3 错误一：诊断原文实为 `TS2339: Property 'userName' does not exist on type 'ProfileCard'`，且关闭 strictTemplates 也报（基础检查常开）。
3. 14.4 错误二：strictDomEventTypes 对 `(input)`/`(click)` 等 DOM 事件在本版本零诊断（void 元素被内部收窄 + DOM 事件处理器无强类型），正文场景不可复现；修法一 `as` 断言模板写法 NG5002 编译不过。
4. 14.5 错误三：诊断原文实为 `TS2531: Object is possibly 'null'`，同样关闭 strictTemplates 也报。
5. 14.6「先关后开再修」：第 1 步「构建通过（静默）」不可复现；「差异只在开关状态」不成立（开/关输出相同）。
6. 讲解片段与工程实物对照：14-6/14-8 讲解片段在工程内为完整组件文件（isUser 进了组件类、contracts 为 input.required 并在 app.html 绑定字面量）；`.broken` 版本为并存修复前形态；tsconfig 实物为纯 JSON（清单 14-9 的注释行由本 README 承担）。
7. 正文若需保留「三错误」叙事，可行方案（供 writer/fact-checker 裁定）：错误一/三按实测口径重写（强调基础检查常开 + 诊断原文）；错误二改为输出事件类型不匹配（自定义组件 output 的 $event 类型检查在 strictTemplates 下仍有诊断，实测留待后续章节）或改述为 Angular 20.2 前的历史行为。
