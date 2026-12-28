# 用途: 从 chapter-017.md 提取 source= 围栏逐字节写入 lab/ch17/router-demo 对应文件，并做逐字 diff
# 输入: chapters/chapter-017.md
# Output: lab/ch17/router-demo/src/app/{app.routes.ts,guards/auth.guard.ts,guards/role.guard.ts,resolvers/project.resolver.ts}
# 是否确定性: 是（同一章稿同一输出）
# 复用提示: 换章时改 CHAPTER 与 LAB 常量即可复用（清单 N~M source= 围栏逐字节落盘+diff 回执凭据）
import re, sys, pathlib

CHAPTER = r"D:/qiand-life/1-projects/xr-knowledge-suite/output/xr-know-035/chapters/chapter-017.md"
LAB = r"D:/qiand-life/1-projects/xr-knowledge-suite/output/xr-know-035/code/angular-book/lab/ch17/router-demo"

text = pathlib.Path(CHAPTER).read_text(encoding="utf-8")
# 围栏形如 ```typescript {title="代码清单17-13: ..." source="lab/ch17/router-demo/src/app/app.routes.ts"}
pat = re.compile(
    r'```typescript \{title="([^"]+)" source="([^"]+)"\}\n(.*?)```',
    re.DOTALL,
)
blocks = pat.findall(text)
assert len(blocks) == 4, f"expect 4 source fences, got {len(blocks)}"

report = []
for title, rel, body in blocks:
    # fence body 末尾自带一个换行（``` 紧跟内容行之后）；落盘为文件尾单换行
    content = body if body.endswith("\n") else body + "\n"
    target = pathlib.Path(LAB) / rel[len("lab/ch17/router-demo/"):]
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding="utf-8", newline="\n")
    # E15 凭据：读回并逐字 diff
    back = target.read_text(encoding="utf-8")
    identical = back == content
    report.append((title, rel, identical, len(content.splitlines())))

for title, rel, identical, nlines in report:
    print(f"{'OK' if identical else 'DIFF'} {title} -> {rel} ({nlines} lines)")

if not all(r[2] for r in report):
    sys.exit(2)
print("ALL-IDENTICAL 4/4")
