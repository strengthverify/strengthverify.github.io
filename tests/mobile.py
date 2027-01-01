"""Smoke-test the published build at touch-screen sizes, without submitting data."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
origin = f"http://127.0.0.1:{server.server_port}"
with sync_playwright() as pw:
    for engine, width in [(pw.chromium, 412), (pw.webkit, 390)]:
        browser = engine.launch()
        page = browser.new_page(viewport={"width":width, "height":844}, is_mobile=True, has_touch=True, device_scale_factor=3)
        page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin + "/") else route.abort())
        page.goto(origin + "/#contact", wait_until="domcontentloaded")
        page.locator("#contact form").wait_for()
        assert page.locator("#contact input[name=consent]").is_visible()
        assert page.locator("#contact a[download]").get_attribute("href") == "/StrengthVerify-Pitch.pdf"
        for selector in ("#contact form", "#contact a[download]", "#contact textarea"):
            box = page.locator(selector).bounding_box()
            assert box and box["x"] >= -1 and box["x"] + box["width"] <= width+1, (selector,box)
        for lang in ["en","de"]:
            page.goto(origin + "/research.html?lang=" + lang)
            assert page.locator("html").get_attribute("lang") == lang
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
            page.locator("#person").fill("1")
            page.locator("#assist").fill("4")
            assert page.locator("#total").inner_text().replace(",",".") == "5.0 N"
        print(engine.name, width, "passed")
        browser.close()
server.shutdown()
