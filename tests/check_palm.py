"""Offline smoke tests with a local hand model and generated image fixtures."""
import json
from pathlib import Path
import subprocess
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
origin = "https://palm.test"
paths = []
unexpected = []
errors = []
# Check the common header assets on the same origin, with no parameters or bodies.
header_assets = {"plk-site.css": "stylesheet", "plk-mark.png": "image"}
asset_queries = {"palm.css":"v=4", "palm.js":"v=4", "palm-reading.js":"v=3",
                 "palm-demo.js":"v=2", "palm-lines.js":"v=2"}


def local(route, landmark_stub=None):
    req = route.request
    u = urlsplit(req.url)
    path = u.path.lstrip("/")
    allowed = {"palm.html", "palm.js", "palm-lines.js", "plk-share.js",
               "palm.css", "palm-reading.js", "palm-demo.js",
               "plk-guide.css", "logo.jpg", "favicon.ico", "palm-model/hand_landmarker.task",
               "palm-model/vision_bundle.mjs"}
    if (path in header_assets and req.url == origin + "/" + path
            and req.resource_type == header_assets[path]):
        allowed.add(path)
    allowed.update("palm-model/wasm/vision_wasm_" + name + ext
                   for name in ["internal", "nosimd_internal"] for ext in [".js", ".wasm"])
    if (req.method != "GET" or not req.url.startswith(origin + "/") or path not in allowed
            or u.query != asset_queries.get(path, "") or req.post_data is not None):
        unexpected.append((req.method, path))
        return route.abort()
    paths.append(path)
    if path == "palm-model/vision_bundle.mjs" and landmark_stub is not None:
        return route.fulfill(body=landmark_stub, content_type="application/javascript")
    file = root / path
    if not file.is_file():
        return route.fulfill(status=404, body="")
    if path.endswith(".mjs"):
        return route.fulfill(path=file, content_type="application/javascript")
    return route.fulfill(path=file)


def fixtures():
    """Supply only landmark positions to the test double, leaving detection of folds to the site."""
    source = """
      const {fixture}=require('./tests/palm-fixtures.cjs');
      const {palmCreases}=require('./palm-lines.js');
      const data={};
      for (const key of ['regular','missingHeart','blankPalm','weak']){
        const {data:rgb,width,height,landmarks}=fixture(key==='weak'?{strength:.16}:key);
        data[key]={width,height,pixels:Buffer.from(rgb).toString('base64')};
        if(key==='regular'){
          data.points=landmarks;
          data.lines=palmCreases.find(rgb,width,height,landmarks).lines;
        }
      }
      process.stdout.write(JSON.stringify(data));
    """
    images = json.loads(subprocess.check_output(["node", "-e", source], cwd=root))
    stub = """
      export const FilesetResolver={forVisionTasks:async()=>({})};
      export const HandLandmarker={createFromOptions:async()=>{
        document.documentElement.dataset.readerWaiting='yes';
        await window.readerGate;
        return {close(){},detect(){
          window.detections++;
          return {landmarks:[POINTS],handedness:[[{categoryName:'Left',score:.96}]]};
        }};
      }};
    """.replace("POINTS", json.dumps(images.pop("points")))
    return images, stub


def choose(page, image, selector="#disk"):
    # Exercise actual file decoding and the canvas with the same PNG on repeat selection.
    page.evaluate("""async ({image,selector}) => {
        const {width, height, pixels}=image;
        const raw=atob(pixels), rgba=new Uint8ClampedArray(raw.length);
        for(let i=0; i<raw.length; i++) rgba[i]=raw.charCodeAt(i);
        const canvas=document.createElement('canvas');
        canvas.width=width; canvas.height=height;
        canvas.getContext('2d').putImageData(new ImageData(rgba,width,height),0,0);
        const blob=await new Promise(done=>canvas.toBlob(done));
        const input=document.querySelector(selector), data=new DataTransfer();
        data.items.add(new File([blob], 'private-fixture.png', {type:'image/png'}));
        input.files=data.files;
        input.dispatchEvent(new Event('change',{bubbles:true}));
    }""", {"image": image, "selector": selector})


def fits(page):
    assert page.evaluate("() => document.documentElement.scrollWidth <= innerWidth + 1"), page.viewport_size


def empty_image(page):
    expect(page.locator("#work")).to_be_hidden()
    expect(page.locator("#palmPhone80 a")).to_have_count(0)
    expect(page.locator("#palmOther80")).to_be_visible()
    expect(page.locator("#reading article")).to_have_count(0)
    for field in ("headline", "intro", "exercise", "detailTitle", "basis", "practiceTitle"):
        expect(page.locator("#"+field)).to_have_text("")
    assert page.locator("#photo").evaluate("c => c.width <= 1 && c.height <= 1")
    assert page.evaluate("() => ['cam','disk'].every(id=>!document.getElementById(id).files.length)")


def check_topics(page, lines, *, demo=False):
    """Check the on-screen words, not just the active state of the topic button."""
    loc = page.locator
    seen = {name:set() for name in ("headline", "intro", "exercise")}
    for topic in ("overview", "love", "balance", "work"):
        button = loc(f"#focus button[data-focus='{topic}']")
        button.click()
        expect(button).to_have_attribute("aria-pressed", "true")
        quick = loc("#palmPhone80 a")
        if demo:
            expect(quick).to_have_count(0)
        else:
            expect(quick).to_be_visible()
            expect(quick).to_have_attribute("href", "/?from=palm#qkn")
            expect(quick).to_have_attribute("rel", "noopener noreferrer")
            expect(quick).to_have_attribute("target", "_blank")
            expect(quick).to_have_text({"overview":"เช็กเบอร์เดิมฟรี", "work":"เช็กเบอร์กับอาชีพฟรี",
                                        "love":"ดูคู่เลขในเบอร์ฟรี", "balance":"ดูความหมายเบอร์เดิมฟรี"}[topic])
            expect(loc("#palmOther80")).to_be_hidden()
        expect(loc("#reading article")).to_have_count(3)
        report = page.evaluate("([lines,topic]) => window.PalmReading.read(lines,topic)", [lines,topic])
        for name in seen:
            field = loc("#"+name)
            expect(field).to_be_visible()
            expect(field).to_have_text(report[name])
            seen[name].add(field.inner_text())
        for card in report["cards"]:
            assert card["usable"]
            article = loc(f"#reading article[data-line='{card['id']}']")
            expect(article).to_be_visible()
            for name in ("meaning","caution","action"):
                assert card[name] and card[name] in article.inner_text(), (topic,card["id"],name)
        fits(page)
    assert all(len(words) == 4 and all(words) for words in seen.values())


def check_readings(browser, images, stub, width):
    mobile = width < 700
    page = browser.new_page(viewport={"width":width, "height":844}, is_mobile=mobile,
                            has_touch=mobile, locale="th-TH", timezone_id="Asia/Bangkok",
                            reduced_motion="reduce", service_workers="block")
    page.set_default_timeout(8000)
    page.route("**/*", lambda route: local(route, stub))
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.add_init_script("""
        window.detections=0; window.printCalls=0;
        window.readerGate=new Promise(resolve=>window.releaseReader=resolve);
        window.print=()=>{window.printCalls++};
        Object.defineProperty(navigator,'share',{value:async data=>{window.inviteData=data}});
    """)
    start = len(paths)
    loc = page.locator
    work, cards = loc("#work"), loc("#reading article")
    try:
        page.goto(origin + "/palm.html")
        expect(loc("main a[href='guide.html']").first).to_be_attached()
        expect(loc("#palmPhone80 a")).to_have_count(0)
        fits(page)
        loc("#demo").click()
        expect(work).to_be_visible()
        expect(loc("#demoNotice")).to_be_visible()
        expect(cards).to_have_count(3)
        expect(loc("#compareStart")).to_be_hidden()
        fits(page)
        demo = page.evaluate("() => window.PalmIllustration(document.createElement('canvas')).lines")
        check_topics(page, demo, demo=True)
        loc("#jumpReading").click()
        expect(loc("#detailTitle")).to_be_focused()
        expect(loc("#detailTitle")).to_contain_text("การงาน")
        loc("#backFocus").click()
        expect(loc("#focusLabel")).to_be_focused()
        assert page.evaluate("() => window.detections") == 0
        loc("#clear").click()
        empty_image(page)
        loc("#disk").set_input_files({"name":"wrong.txt", "mimeType":"text/plain", "buffer":b"x"})
        expect(loc("#state")).to_contain_text("JPG")
        empty_image(page)
        assert not any(path.startswith("palm-model/") for path in paths[start:])
        if width == 390:
            # Hold the local reader pending and cancel before it can inspect the picture.
            choose(page, images["regular"])
            expect(loc("html")).to_have_attribute("data-reader-waiting", "yes")
            expect(loc("#cancel")).to_be_visible()
            loc("#cancel").click()
            empty_image(page)
        page.evaluate("() => window.releaseReader()")
        choose(page, images["regular"])
        expect(work).to_be_visible()
        expect(loc("#demoNotice")).to_be_hidden()
        expect(cards).to_have_count(3)
        assert page.evaluate("() => window.detections") == 1
        check_topics(page, images["lines"])
        assert page.evaluate("() => window.detections") == 1
        line = loc("#key button[data-line='0']")
        line.click()
        expect(line).to_have_attribute("aria-pressed", "true")
        loc("#zoom").click()
        expect(loc("#zoom")).to_have_attribute("aria-pressed", "true")
        fits(page)
        loc("#zoom").click()
        loc("#toggle").click()
        expect(loc("#toggle")).to_have_attribute("aria-pressed", "false")
        loc("#toggle").click()
        expect(loc("#toggle")).to_have_attribute("aria-pressed", "true")
        loc("#print").click()
        assert page.evaluate("() => window.printCalls") == 1
        page.emulate_media(media="print")
        expect(loc("#palmPhone80 a")).to_be_hidden()
        expect(loc("#plot")).to_be_hidden()
        expect(loc("#print")).to_be_hidden()
        expect(loc("#reading")).to_be_visible()
        for field in ("headline", "intro", "exercise"):
            expect(loc("#"+field)).to_be_visible()
        expect(loc("#focus")).to_be_hidden()
        expect(loc("#photo")).to_be_hidden()
        assert "private-fixture.png" not in loc("body").inner_text()
        page.emulate_media(media="screen")
        loc("#invite").click()
        payload = page.evaluate("() => window.inviteData")
        assert set(payload) == {"title","url"}
        assert payload["url"] == ("https://www.palangtuaylek.com/palm.html"
                                  "?utm_source=visitor&utm_medium=share&utm_campaign=invite&utm_content=palm")
        loc("#compareStart").click()
        expect(loc("#compareHint")).to_be_visible()
        empty_image(page)
        choose(page, images["missingHeart"], "#cam")
        expect(cards).to_have_count(2)
        expect(loc("#key button[data-line='2']")).to_have_count(0)
        expect(loc("#retry")).to_contain_text("เส้นหัวใจ")
        assert "เส้นหัวใจ" not in loc("#reading").inner_text()
        assert "เส้นหัวใจ" not in loc("#basis").inner_text()
        expect(loc("#basis")).to_contain_text("เฉพาะภาพที่สอง")
        expect(loc("#compareResult")).to_be_visible()
        expect(loc("#palmPhone80 a")).to_have_count(1)
        expect(loc("#palmPhone80 a")).to_have_attribute("href", "/?from=palm#qkn")
        fits(page)
        loc("#clear").click()
        empty_image(page)
        expect(loc("#compareResult")).to_be_hidden()
        expect(loc("#compareHint")).to_be_hidden()
        choose(page, images["blankPalm"])
        expect(loc("#state")).to_contain_text("รอยพับ")
        empty_image(page)
        choose(page, images["weak"])
        expect(cards).to_have_count(3)
        expect(loc("#headline")).to_contain_text("ยังไม่ชัดพอ")
        expect(loc("#palmPhone80 a")).to_have_count(0)
        expect(loc("#exercise")).to_contain_text("ถ่ายใหม่")
        expect(loc("#focus")).to_be_hidden()
        expect(loc("#basis")).to_be_hidden()
        expect(loc("#reading b")).to_have_count(0)
        expect(loc("#reading p.fine")).to_have_count(3)
        fits(page)
        choose(page, images["regular"])
        expect(cards).to_have_count(3)
        expect(loc("#focus")).to_be_visible()
        expect(loc("#compareResult")).to_be_hidden()
        loc("#compareStart").click()
        loc("#clearAll").click()
        empty_image(page)
        expect(loc("#compareHint")).to_be_hidden()
        assert "private-fixture.png" not in page.content()
        assert not unexpected, unexpected
        assert not errors, errors
        print("Palm demo, four distinct topics, fixture readings, print, comparison, privacy and clearing passed", width)
    finally:
        page.close()


with sync_playwright() as p:
    browser = p.chromium.launch(args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    page.route("**/*", lambda route: local(route))
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto(origin + "/palm.html")
    assert set(header_assets).issubset(paths), "Missing shared header assets"
    assert set(asset_queries).issubset(paths), "Missing palm reader assets"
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
    page.close()
    images, stub = fixtures()
    for width in (320,390,1280):
        check_readings(browser, images, stub, width)
    browser.close()
