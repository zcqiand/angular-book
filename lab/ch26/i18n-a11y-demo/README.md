# i18n-a11y-demo（lab/ch26 实测工程）

第 26 章《国际化（i18n）与无障碍》全部工程主张的实测工程。实测日期 2026-12-29。

实测环境：Node v24.15.0 / npm 11.12.1 / @angular/* 22.3.4 / @angular/cdk 22.3.5 / @angular/localize 22.3.4 / @angular/cli 22.3.2 / TypeScript 6.0.2 / playwright 1.66.1（真实键盘事件走 CDP；关键结论 headed+headless 双模式核对）。版本口径截至 Angular v22.x。

## 工程文件与章围栏对应

| 章清单 | 工程文件 | 对应方式 |
| --- | --- | --- |
| 26-2 | `src/app/app.ts` | 逐字 |
| 26-3 / 26-8 / 26-9 / 26-11 / 26-13 | `src/app/app.html` | 各节选逐字在盘（装配补记见下） |
| 26-4 | `angular.json` i18n 区块 | 键位值逐字（缩进层级见装配补记 6） |
| 26-6 | `src/locale/messages.xlf` | extract-i18n 实产 |
| 26-7 | `src/locale/messages.en-US.xlf` | 自源文件复制，逐条补 target |
| 26-12 | `src/app/a11y-before.html` | 逐字（整改前参考件，不参与编译） |
| 26-1 / 26-5 / 26-10 | 命令 | 见各实测项 |

装配补记（围栏之外的必要装配，全部在盘可查）：

1. `npm install @angular/localize`：ng new --defaults 装完 CDK 后直接跑清单 26-5 报错（原文见实测项 1），补装后通过——W2。
2. `src/app/app.html` 输入框插入一行 `#sampleIdInput (input)="updateSampleId(sampleIdInput.value)"`（组件类 `updateSampleId` 的调用点；清单 26-13 节选未含事件绑定行）。
3. `src/app/app.html` 错误文案按 26.6 正文「错误元素随 @if 移除」包 `@if (sampleIdError()) { … }`（清单 26-13 节选未含包裹行）。
4. `src/app/app.config.ts` 增加 `registerLocaleData(localeEn)`（26.3 正文口径：en-US 的 locale 数据须先注册）。
5. 删除 ng new 默认 `app.spec.ts`（其断言针对脚手架占位标题，与本页面不符；本章无测试主张）。
6. `angular.json` 的 i18n 区块按官方 schema 落在 project 层（`projects.i18n-a11y-demo.i18n`），块内键位值与清单 26-4 逐字一致，绝对缩进随真实文件层级；另实测根级 i18n 亦能构建出双 locale 产物（CLI 22.3.2，非文档口径，未采用）。

围栏逐字核对（P220 自查，机扫）：清单 26-2/26-3/26-8/26-9/26-11/26-12 与工程文件逐字且连续一致（26-8 已随同步批对齐终态）；清单 26-13 九行全部逐字在盘（唯一插入=装配补记第 2 条 `#sampleIdInput` 事件绑定行，不连续；E 修复后续批已将错误段 `@if` 包裹纳入围栏并同步 lab 缩进）；清单 26-4/26-6 键位值与文案逐字在盘，绝对缩进为节选归一写法（W5/W6）；清单 26-7 正文仍是旧 `#` 形态，待编排层按本轮实产回填（实产原文见文末同步批记录）。

## 实测项 1：ng extract-i18n（messages.xlf 生成记录）

首次直跑（未装 @angular/localize）原始输出：

```
i18n extraction requires the '@angular/localize' package. You can add it by using 'ng add @angular/localize'.
```

补装 `npm install @angular/localize@^22.2.0`（实装 22.3.4）后重跑 `npx ng extract-i18n --output-path src/locale`，原始输出（全文见 `_work/logs/extract-i18n.log`）：

```
❯ Building...
✔ Building...
Initial chunk files   | Names         |  Raw size
main-5YKNESXI.js      | main          |   1.45 MB | 
polyfills-AAZ3Q5G4.js | polyfills     |   2.46 kB | 
styles-HRJXPUWF.css   | styles        | 550 bytes | 

                      | Initial total |   1.45 MB

Application bundle generation complete. [41.059 seconds] - 2026-12-29T00:20:18.465Z

▲ WARNING  Locale data for 'zh-CN' cannot be found. Using locale data for 'zh'. [plugin angular-locale-data]

Extraction Complete. (Messages: 11)
```

结果：`src/locale/messages.xlf` 生成，11 条 trans-unit。ICU 文案（清单 26-8 新插值形态）抽取后 source 为 `{VAR_PLURAL, plural, =0 {没有项目} other {<x id="INTERPOLATION"/> 个项目}}`（分支内 `{{projectCount()}}` 抽成 `<x id="INTERPOLATION"/>` 占位符，id=`9151075755007889099`）；日期插值抽取为 `<x id="INTERPOLATION" equiv-text="{{ syncedAt() | date:'short' }}"/>` 占位符。trans-unit 的 id 是抽取器生成的真实数值（如「试验数据一览」=`6222305445024259196`），清单 26-6/26-7 的 `id="..."` 为示意——W5。

zh-CN locale 数据警告每次构建/抽取均出现（回退用 zh 数据，文案不受影响），原文见上方与各构建日志。

## 实测项 2：ng build --localize 与产物目录形态

命令 `npx ng build --localize`，原始输出尾部（全文见 `_work/logs/build-localize.log`）：

```
Initial chunk files   | Names         |  Raw size | Estimated transfer size
main-AX74CXKP.js      | main          | 261.21 kB |                73.07 kB
styles-5YWXCWK3.css   | styles        | 382 bytes |               382 bytes
polyfills-RH2VALVM.js | polyfills     |  88 bytes |                88 bytes

                      | Initial total | 261.68 kB |                73.54 kB

Application bundle generation complete. [3.047 seconds] - 2026-12-29T00:21:07.557Z

▲ WARNING  Locale data for 'zh-CN' cannot be found. Using locale data for 'zh'.

Output location: D:\qiand-life\1-projects\xr-knowledge-suite\output\xr-know-035\code\angular-book\lab\ch26\i18n-a11y-demo\dist\i18n-a11y-demo
```

产物目录实测：

```
dist/i18n-a11y-demo/browser/
├── en-US/   (index.html + main-*.js + polyfills-*.js + styles-*.css + favicon.ico)
└── zh-CN/   (同上五件)
```

与章内示意 `dist/i18n-a11y-demo/browser/{en-US,zh-CN}/index.html` 形态一致（示意只列 index.html，实际另有 JS/CSS/字体图标资源）。任一目录交静态服务器得对应语言整站——已用 `_work/server.mjs` 实测验证。

## 实测项 3：两 locale 同一处文案对照

命令：`node _work/probe-icu.mjs http://127.0.0.1:4261/zh-CN/`（en-US 同理），playwright 读渲染文本。

（2026-12-29 同步批更新：ICU 行已按清单 26-8 终态改为分支内数字插值 `other {{{projectCount()}} 个项目}` 并重跑抽取/构建，下列为本轮实产读数；旧 `#` 形态读数「# 个项目 / # projects」见文末同步批记录。）

zh-CN 实测：

```
{"h1":"试验数据一览","ps":["样本编号由字母与数字组成","2 个项目","同步已完成","同步时间 2026/12/29 10:30","样本编号由字母与数字组成。"]}
```

en-US 实测：

```
{"h1":"Experiment Data Overview","ps":["Sample IDs consist of letters and digits","2 projects","Sync completed","Sync time 12/29/26, 10:30 AM","Sample IDs consist of letters and digits."]}
```

取值变化逐分支对照（填编号提交，projectCount 2→3）：

```
zh-CN | before: 2 个项目 | after submit: 3 个项目
en-US | before: 2 projects | after submit: 3 projects
```

- 日期格式对照成立：同一时间值（2026-12-29 10:30）在 zh-CN 产物为 `2026/12/29 10:30`，en-US 产物为 `12/29/26, 10:30 AM`。
- ICU 复数分支：插值形态下两 locale 数字随信号取值替换（2/3 均实测），=0 分支文案「没有项目 / no projects」在盘。
- 其余文案两 locale 对照一致。aria-label 不随 locale 翻译（未标 i18n 属性，en-US 产物仍为「打开填写帮助」）。

## 实测项 4：键盘走查①-③全程记录

命令：`node _work/server.mjs 4260`（静态托管 dist）+ `node _work/walkthrough.mjs`（真实键盘事件）。全文原始输出见 `_work/logs/walkthrough.log`，要点如下。

走查①（焦点顺序）：

```
Tab#1: button 「提交」 outline=auto/1px 焦点框可见=true
Tab#2: button[aria-label=打开填写帮助] 「?」 outline=auto/1px 焦点框可见=true
Tab#3: input[aria-label=样本编号] 「」 outline=auto/1px 焦点框可见=true
Tab#4: div 「」 outline=none/0px 焦点框可见=false
Tab#5: div 「」 outline=none/0px 焦点框可见=false
```

- 可见元素焦点序=提交按钮→帮助按钮→输入框，与视觉顺序一致，逐落点焦点框可见（浏览器默认 outline）。
- Tab#4/#5 落在 cdkTrapFocus 注入的隐藏锚点 div（outline=none；锚点在对话框外、app-root 直属子级，对话框关闭时也在 Tab 序内）——CDK 内部件，非页面内容，如实记录。

走查②（对话框）：

```
Enter 后 dialog.open=true 焦点在对话框内=true
对话框内焦点落点: button 「关闭」 outline=auto/1px
Tab#1: 焦点在对话框内=false body
Tab#2: 焦点在对话框内=true button 「关闭」
Tab#3: 焦点在对话框内=false body
Shift+Tab#1: 焦点在对话框内=true button 「关闭」
Shift+Tab#2: 焦点在对话框内=false body
Shift+Tab#3: 焦点在对话框内=true button 「关闭」
Esc 后 dialog.open=false 关闭后焦点: button[aria-label=打开填写帮助] 「?」
```

（同步批复跑走查②原文含页面全文回显，plural 行已是「2 个项目」，见 `_work/logs/walkthrough.log`。）

- Enter 打开、焦点入对话框（落「关闭」按钮）、Esc 关闭、关闭后焦点归还打开按钮——全部成立。
- **焦点循环每圈有一次落在 body**（关闭→body→关闭…），headed+headless 双模式一致；纯原生 dialog 最小样（无 CDK、无 Angular）同样复现——属 Chromium（playwright 1.66 附带版）的浏览器行为，不是 cdkTrapFocus 失效。「焦点始终停在对话框内」按字面口径实测不成立——W3。

走查③（提交主流程）：

```
Esc 后焦点: button[aria-label=打开填写帮助] 「?」
Shift+Tab#1 落点: button 「提交」
输入框值: S-001
落点(Shift+Tab 两次回提交按钮): button 「提交」
提交后 role=status 提示: 「数据已刷新」
提示出现位置(DOM): 位于 <P> 与 <BUTTON> 之间
all <p> 提交后: ["样本编号由字母与数字组成","3 个项目","同步已完成","同步时间 2026/12/29 09:17","样本编号由字母与数字组成。"]
```

- 焦点序（提交→帮助→输入框）下，Esc 后 Shift+Tab 落提交按钮；实测走通路径=Tab 进输入框 → 键入 S-001 → Shift+Tab 两次回提交按钮 → Enter，与正文走查③（同步批后）口径一致。
- 提交后 role=status 动态提示出现在日期段落与帮助按钮之间，项目数与同步时间同步更新（ICU 插值形态实测「2 个项目→3 个项目 / 2 projects→3 projects」）。

错误路径（role=alert）：

```
错误提示: 「样本编号不能为空」 role=alert
aria-invalid=true
aria-describedby=sample-id-help sample-id-error
重新填写提交后 [role=alert] 数量: 0
重新填写提交后 [role=status] 文本: 「数据已刷新」
```

空编号提交→错误文案插入并可播报、aria-invalid 置真；重新填写提交→错误文案随 @if 移除、动态提示出现。与表 26-1 第 9/10 行一致。

## 实测项 5：缺失 i18n target 实验（表 26-2 第 4 行「已实测」档依据）

操作：`messages.en-US.xlf` 删除「提交」一条的 `<target>Submit</target>`，重跑 `npx ng build --localize`（原文见 `_work/logs/build-missing-target.log`）。

结果：

- 构建通过，EXIT=0，无任何 missing-translation 报错或警告（仅常规 zh-CN locale 数据警告）。
- en-US 产物该处文案回退为源语言原文「提交」（编译产物实测 `let n;n="提交";`），其余文案正常翻译（h1 仍为 Experiment Data Overview）。

即：缺 target 既不报错也不警告，产物静默回退源文案。

## 实测项 6：en-US 加长文案重建对照（表 26-2 第 5 行）

操作：h1 target 临时改为 134 字符长英文标题，重跑 `npx ng build --localize`，playwright 量测（视口 800px）：

```
{"fontSize":"32px","lineHeight":"normal","scrollH":168,"clientH":168,"clientW":672,"wrapOK":true}
```

对照基线：zh-CN h1 单行 clientHeight=42px。长文案在容器宽 672px 内换行为 4 行（168px），无横向溢出（wrapOK=true）。截图 `_work/shot-06-longtext.png`。测后已还原并重建。

## 实测项 7：颜色对比度人工核对（表 26-1 末行，未计分）

人工核对截图 `_work/shot-01-focus.png`（zh-CN）、`shot-05-enUS.png`（en-US）、`shot-04-error.png`（错误态）：浅底（#f7f7f5）深字（#1a1a1a），标题/正文/按钮文字清晰可读；帮助文案灰字（#555）与错误文案红字（#b00020）亦可辨认。未跑工具打分（章面口径：人工核对，未计分）。

## 实测项 8：角色播报核对

playwright DOM 实测（走查脚本末段）：

```
{"statusRole":true,"statusAriaLive":"polite","alertRole":"(未触发时不存在)","helpBtnAriaLabel":"打开填写帮助","inputAriaLabel":"样本编号"}
```

role="status" 在盘且 aria-live="polite"（status 隐含 polite 档）；role="alert" 元素随错误插入/移除（见走查错误路径）；aria-label 两处在盘。读屏软件的实际播报未测（无读屏环境），章面 26.6 的播报表述按属性语义口径核对。

## Angular Aria 处置（照 MANIFEST 分档维持）

本章工程未接入 @angular/aria（包未进 package.json）。npm 源核查沿用 lab/ch20 回执口径（包名 @angular/aria、latest 22.3.5、subpath 7 原语、无 dialog 原语、peerDependencies @angular/cdk 22.3.5 + @angular/core ^22），本章未重复核查；原语接入未实测，未补测伪装。

## 复跑指引

```
npm install
npx ng extract-i18n --output-path src/locale
npx ng build --localize
node _work/server.mjs 4260
node _work/walkthrough.mjs   # 另开终端
```

正文↔实态差异全文见 `_WORK-W申报.md`（W1-W6，其中 W1-W4 的正文侧已由修复批更新）。`_work/` 全部为过程件（脚本/截图/日志/实验备份），不入库。

## 同步批记录（2026-12-29，D 修复后续 lab 同步批）

正文围栏由 D 修复臂改到新形态后，lab 侧四步同步：

1. `src/app/app.html` ICU 行同步为清单 26-8 终态：`<p i18n>{projectCount(), plural, =0 {没有项目} other {{{projectCount()}} 个项目}}</p>`；`messages.en-US.xlf` 对应 trans-unit 同口径改为分支内插值并保留 en 独有 one 分支。
2. 重跑 `npx ng extract-i18n --output-path src/locale`（Messages: 11）+ `npx ng build --localize`（EXIT 0）+ probe 复测，读数见实测项 3（「2 个项目 / 2 projects」「3 个项目 / 3 projects」级）。
3. 重跑实产的新 trans-unit 原文（id=9151075755007889099，旧 id=5713489968481971046 作废）：
   - source：`{VAR_PLURAL, plural, =0 {没有项目} other {<x id="INTERPOLATION"/> 个项目}}`
   - target：`{VAR_PLURAL, plural, =0 {no projects} one {<x id="INTERPOLATION"/> project} other {<x id="INTERPOLATION"/> projects}}`
4. 装配补记第 1 条核对：`@angular/localize` 补装记录在盘（package.json `"@angular/localize": "^22.3.4"`，实装 22.3.4），清单 26-1 正文侧已由修复批补齐 `npm install @angular/localize` 一行，与盘上一致。

P220 复核：清单 26-8 恢复逐字连续一致；清单 26-7 正文待回填（lab 实产已按新形态落盘，编排层据此回填正文后 26-7 恢复一致）。

E 修复批后续（2026-12-29，P220 双改双证）：正文清单 26-13 补回错误段 `@if (sampleIdError()) { … }` 包裹，lab 侧错误行缩进补齐 2 空格与围栏逐字一致（本工程唯一改动，1 行）；机扫四围栏 26-8/26-9/26-11/26-13 全部逐字+顺序在盘（26-13 非连续=装配补记第 2 条 `#sampleIdInput` 插入行所致）；重跑 `npx ng build --localize` EXIT=0（日志 `_work/logs/build-p220-resync.log`，仅常规 zh-CN locale 数据警告）。
