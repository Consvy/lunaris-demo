#!/usr/bin/env python3
# 工具脚本：将 styles.css 重新内联到 index.html 的 <style type="text/tailwindcss"> 块中
# 用法：python3 tools/sync_styles.py

import re
import pathlib

PROJECT_ROOT = pathlib.Path(__file__).resolve().parent.parent
CSS_PATH = PROJECT_ROOT / 'styles.css'
HTML_PATH = PROJECT_ROOT / 'index.html'

STYLE_TAG_PATTERN = re.compile(
    r'(<style type="text/tailwindcss">).*?(</style>)',
    re.DOTALL
)

def main():
    if not CSS_PATH.exists():
        raise FileNotFoundError(f'找不到 CSS 文件：{CSS_PATH}')
    if not HTML_PATH.exists():
        raise FileNotFoundError(f'找不到 HTML 文件：{HTML_PATH}')

    css = CSS_PATH.read_text(encoding='utf-8')
    html = HTML_PATH.read_text(encoding='utf-8')

    if not STYLE_TAG_PATTERN.search(html):
        raise RuntimeError(
            f'找不到 {HTML_PATH} 中的 <style type="text/tailwindcss"> 标签，'
            '请确认 index.html 内联入口仍然存在。'
        )

    new_html = STYLE_TAG_PATTERN.sub(
        lambda m: m.group(1) + '\n' + css + '\n' + m.group(2),
        html
    )

    HTML_PATH.write_text(new_html, encoding='utf-8')
    print('已将 styles.css 重新内联到 index.html')

if __name__ == '__main__':
    main()
