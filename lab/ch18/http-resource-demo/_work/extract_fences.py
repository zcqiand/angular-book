# 用途: 从 chapter-018.md 定稿逐字抽取 source= 围栏体, 写入 lab/ch18 工程文件
# 输入: chapters/chapter-018.md
# Output: lab/ch18/http-resource-demo/src/app/** 四个围栏文件
# 是否确定性: 是(同输入同输出); 复用提示: ch0NN 实测臂可复制改路径
import re, os, sys

CH = r"D:/qiand-life/1-projects/xr-knowledge-suite/output/xr-know-035/chapters/chapter-018.md"
ROOT = r"D:/qiand-life/1-projects/xr-knowledge-suite/output/xr-know-035/code/angular-book/lab/ch18/http-resource-demo"

text = open(CH, encoding="utf-8").read()
# 围栏头格式: ```lang {title="代码清单18-8: ..." source="lab/ch18/..."}
pat = re.compile(r'```[a-z]+\s*\{title="[^"]*"\s+source="([^"]+)"\}\n(.*?)```', re.S)
matches = pat.findall(text)
assert len(matches) == 4, f"expect 4 source fences, got {len(matches)}"

for src, body in matches:
    assert src.startswith("lab/ch18/http-resource-demo/"), src
    target = os.path.join(ROOT, src.replace("/", os.sep).replace("lab/ch18/http-resource-demo" + os.sep, "").replace("lab/ch18/http-resource-demo/", ""))
    target = os.path.join(ROOT, os.path.relpath(src.replace("lab/ch18/http-resource-demo/", ""), ""))
    os.makedirs(os.path.dirname(target), exist_ok=True)
    # body 已含末尾换行(围栏闭合前), 围栏体逐字写入
    with open(target, "w", encoding="utf-8", newline="") as f:
        f.write(body)
    print("WROTE", target, len(body), "chars")
print("OK 4 fences")
