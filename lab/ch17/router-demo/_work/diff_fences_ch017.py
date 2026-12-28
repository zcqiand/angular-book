# 用途: E15 凭据——章定稿 4 个 source= 围栏 vs 工程文件 difflib 逐字 diff（剥题行），报 N/N 全等
# 输入: chapters/chapter-017.md + lab/ch17/router-demo 工程文件（当前盘上态，独立于提取脚本复核）
# Output: stdout 逐文件 diff 结果 + ALL-EQUAL N/N
# 是否确定性: 是
# 复用提示: 换章改 CHAPTER/LAB 与 FENCES 映射（清单号 -> 工程相对路径）
import difflib, pathlib, sys

CHAPTER = r"D:/qiand-life/1-projects/xr-knowledge-suite/output/xr-know-035/chapters/chapter-017.md"
LAB = r"D:/qiand-life/1-projects/xr-knowledge-suite/output/xr-know-035/code/angular-book/lab/ch17/router-demo"
FENCES = {
    "17-13": "src/app/app.routes.ts",
    "17-14": "src/app/guards/auth.guard.ts",
    "17-15": "src/app/guards/role.guard.ts",
    "17-16": "src/app/resolvers/project.resolver.ts",
}

text = pathlib.Path(CHAPTER).read_text(encoding="utf-8")
lines = text.splitlines()
equal = 0
details = []
for no, rel in FENCES.items():
    # 定位题行 ```typescript {title="代码清单N: ..." source="..."}
    start = None
    for i, ln in enumerate(lines):
        if ln.startswith("```typescript") and f'"代码清单{no}:' in ln and 'source="' in ln:
            # 核对 source 与目标一致
            src = ln.split('source="')[1].split('"')[0]
            assert src == f"lab/ch17/router-demo/{rel}", f"{no} source 不匹配: {src}"
            start = i + 1
            break
    assert start is not None, f"{no} 围栏未找到"
    end = start
    while lines[end] != "```":
        end += 1
    fence_body = lines[start:end]
    file_body = (pathlib.Path(LAB) / rel).read_text(encoding="utf-8").rstrip("\n").splitlines()
    diff = list(difflib.unified_diff(fence_body, file_body, lineterm="", n=0))
    if diff:
        details.append(f"DIFF {no} {rel}:\n" + "\n".join(diff))
    else:
        equal += 1
        details.append(f"EQUAL {no} {rel} ({len(fence_body)} 行逐字全等)")

for d in details:
    print(d)
print(f"ALL-EQUAL {equal}/{len(FENCES)}")
sys.exit(0 if equal == len(FENCES) else 2)
