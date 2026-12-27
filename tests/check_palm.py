"""Phone-sized smoke test with the real local model and an empty synthetic image."""
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
origin = "https://palm.test"
paths = []
unexpected = []
errors = []
# Check the common header assets on the same origin, with no parameters or bodies.
header_assets = {"plk-site.css": "stylesheet", "plk-mark.png": "image"}


def local(route):
    req = route.request
    u = urlsplit(req.url)
    path = u.path.lstrip("/")
    allowed = {"palm.html", "palm.js", "palm-lines.js", "plk-share.js",
               "plk-guide.css", "logo.jpg", "favicon.ico", "palm-model/hand_landmarker.task",
               "palm-model/vision_bundle.mjs"}
    if (path in header_assets and req.url == origin + "/" + path
            and req.resource_type == header_assets[path]):
        allowed.add(path)
    allowed.update("palm-model/wasm/vision_wasm_" + name + ext
                   for name in ["internal", "nosimd_internal"] for ext in [".js", ".wasm"])
    if (req.method != "GET" or not req.url.startswith(origin + "/") or path not in allowed
            or u.query not in ("", "v=auto1", "v=1") or req.post_data is not None):
        unexpected.append((req.method, path))
        return route.abort()
    paths.append(path)
    file = root / path
    if not file.is_file():
        return route.fulfill(status=404, body="")
    if path.endswith(".mjs"):
        return route.fulfill(path=file, content_type="application/javascript")
    return route.fulfill(path=file)


with sync_playwright() as p:
    browser = p.chromium.launch(args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    page.route("**/*", local)
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto(origin + "/palm.html")
    assert set(header_assets).issubset(paths), "Missing shared header assets"
    assert page.locator(".pk-brand img").evaluate("img => img.complete && img.naturalWidth > 0")
    assert page.evaluate("""() => [...document.styleSheets].some(sheet =>
        sheet.href === location.origin + '/plk-site.css' && sheet.cssRules.length > 0)""")
    assert not any(s.startswith("palm-model/") for s in paths)
    assert not page.locator("#confirm, #lines, #side").count()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    # Generate a solid grey canvas in memory. No real images, uploads or external network.
    page.evaluate("""async () => {
        const canvas = document.createElement('canvas');
        canvas.width = 600; canvas.height = 800;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = 'rgb(155,155,155)'; ctx.fillRect(0,0,600,800);
        const data = new DataTransfer();
        const blob = await new Promise(done => canvas.toBlob(done));
        data.items.add(new File([blob], 'blank.png', {type:'image/png'}));
        const picker = document.querySelector('#disk');
        picker.files = data.files;
        picker.dispatchEvent(new Event('change'));
    }""")
    expect(page.locator("#state")).to_contain_text("ยังไม่เห็นฝ่ามือ", timeout=60000)
    expect(page.locator("#work")).to_be_hidden()
    assert "palm-model/hand_landmarker.task" in paths
    assert any(s.endswith(".wasm") for s in paths)
    assert not unexpected, unexpected
    assert not errors, errors
    print("Local hand model loaded, blank image rejected without upload or manual input")
    browser.close()
