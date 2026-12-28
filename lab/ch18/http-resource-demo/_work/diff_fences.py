# 用途: 围栏↔工程逐字 diff（difflib 剥题行），报 N/N 全等
# 输入: chapters/chapter-018.md + lab/ch18/http-resource-demo 工程文件
# Output: stdout 对账结果; 是否确定性: 是; 复用提示: ch0NN 实测臂收尾可复制
import re, os, difflib

CH = r"D:/qiand-life/1-projects/xr-knowledge-suite/output/xr-know-035/chapters/chapter-018.md"
ROOT = r"D:/qiand-life/1-projects/xr-knowledge-suite/output/xr-know-035/code/angular-book/lab/ch18/http-resource-demo"

text = open(CH, encoding="utf-8").read()
pat = re.compile(r'```[a-z]+\s*\{(title="[^"]*")\s+source="([^"]+)"\}\n(.*?)```', re.S)
matches = pat.findall(text)
assert len(matches) == 4, f"expect 4 source fences, got {len(matches)}"

ok = 0
for title, source, body in matches:
    rel = source.split("lab/ch18/http-resource-demo/", 1)[1]
    target = os.path.join(ROOT, rel.replace("/", os.sep))
    actual = open(target, encoding="utf-8", newline="").read()
    fence_lines = body.split("\n")
    file_lines = actual.split("\n")
    diff = list(difflib.unified_diff(fence_lines, file_lines, lineterm="", n=0))
    status = "全等" if body == actual else "有差异"
    if body == actual:
        ok += 1
    print(f"{title} {source}")
    print(f"  围栏 {len(fence_lines)} 行 / 工程 {len(file_lines)} 行 / 字节 {len(body.encode('utf-8'))} vs {len(actual.encode('utf-8'))} -> {status}")
    if diff:
        print("\n".join(diff[:20]))
print(f"\nRESULT: {ok}/{len(matches)} 全等")
