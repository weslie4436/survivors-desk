# -*- coding: utf-8 -*-
"""倖存者們 設計台的門面圖示（apple-touch-icon／PC 桌面捷徑）。

圖示＝入口標誌本人：直接用無頭 Chrome 跑 web/mark.js 畫出的 SVG，再縮成各尺寸，
所以標誌改了只要重跑這支，圖示一定跟著一樣（不會兩邊長不同）。

用法：python web/make_icon.py
改了圖示要提高 index.html／hey.html 裡 apple-touch-icon 的 ?v=，並 push main。
"""
import os
import subprocess
import tempfile

from PIL import Image

WEB = os.path.dirname(os.path.abspath(__file__))
ICONS = os.path.join(WEB, "icons")
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PAGE = """<!doctype html><meta charset="utf-8">
<style>html,body{margin:0;background:transparent}
:root{--rose:#c13584}
#sv-mark{width:1024px;height:1024px;color:#c13584}
#sv-mark svg{width:100%%;height:100%%;display:block}</style>
<div class="sv-mark" id="sv-mark"></div><script>%s</script>"""


def render(tmp):
    mark = open(os.path.join(WEB, "mark.js"), encoding="utf-8").read()
    page = os.path.join(tmp, "mark.html")
    shot = os.path.join(tmp, "mark.png")
    with open(page, "w", encoding="utf-8") as f:
        f.write(PAGE % mark)
    subprocess.run(
        [CHROME, "--headless", "--disable-gpu", "--no-sandbox",
         "--default-background-color=00000000",
         "--user-data-dir=" + os.path.join(tmp, "prof"),
         "--window-size=1024,1024", "--screenshot=" + shot,
         "file:///" + page.replace("\\", "/")],
        check=True, capture_output=True)
    return Image.open(shot).convert("RGBA")


def main():
    os.makedirs(ICONS, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        im = render(tmp)
        for name, size in (("mark-180.png", 180), ("mark-192.png", 192), ("mark-512.png", 512)):
            im.resize((size, size), Image.LANCZOS).save(os.path.join(ICONS, name))
        im.resize((256, 256), Image.LANCZOS).save(
            os.path.join(ICONS, "mark.ico"),
            sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
    print("wrote", ICONS)


if __name__ == "__main__":
    main()
