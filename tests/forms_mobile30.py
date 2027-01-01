"""Synthetic mobile journeys through real forms. Block every request outside the local fixture."""
from pathlib import Path
from urllib.parse import urlparse

def check_forms(browser):
    root = Path(__file__).resolve().parents[1]
    ctx = browser.new_context(viewport={"width": 360, "height": 780}, is_mobile=True,
        has_touch=True, locale="th-TH", timezone_id="Asia/Bangkok",
        service_workers="block", reduced_motion="reduce")
    def offline(route):
        req = route.request
        url = urlparse(req.url)
        path = root / url.path.lstrip("/")
        if (url.netloc == 'offline.test' and req.method == 'GET' and
            path.parent == root and path.suffix in ('.html','.css','.js','.json') and path.is_file()):
            return route.fulfill(path=str(path))
        return route.abort()
    ctx.route("**/*", offline)
    try:
        p = ctx.new_page()
        p.set_default_timeout(5000)
        errors = []
        p.on("pageerror", lambda err: errors.append(str(err)))
        p.goto("https://offline.test/palangtuaylek.html?m=plate")
        p.wait_for_function("() => typeof MODE !== 'undefined' && MODE === 'plate' && PLKPAY.isReady()")
        def mode(key):
            p.evaluate("m => setMode(m)", key)
        def data(**fields):
            p.evaluate("""obj => {
              for (const [key,value] of Object.entries(obj)){
                const el=document.getElementById(key);
                el.value=value;
                el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));
              }
            }""", fields)
        def submit(ok=True):
            p.evaluate("() => document.getElementById('f').requestSubmit()")
            assert bool(p.locator("#result > *").count()) == ok, (p.locator("#err").text_content(),errors[:1])
            if not ok:
                assert p.locator("#err").text_content().strip()
        def empty():
            assert p.locator("#result > *").count()==0
        def birth(d):
            data(sex='f',dd=d,mm='2',yy='2535',hh='0',mi='0',prov='0')
        birth('29')
        p.fill("#plate", "๑กข ๒๓๔๕")
        submit()
        assert p.input_value("#plate") == "1กข 2345"
        assert p.locator("#result section.pay").count()
        score=p.locator("#result .score").first.text_content()
        # A different plate must retire both the result and the payment box.
        p.fill("#plate", "1กข ๒๓46")
        empty()
        assert not p.locator("#result section.pay").count()
        # A mixed Thai/Arabic spelling of the original must yield the same score.
        p.fill("#plate", "1กข ๒๓45")
        assert p.input_value("#plate") == "1กข 2345"
        submit()
        assert p.locator("#result .score").first.text_content()==score
        mode("house")
        data(house="๑๒๓/๔๕")
        submit()
        for value in ["123-45","12/3/4"]:
            data(house=value)
            empty()
            submit(False)
        data(house="๘๘/๙")
        submit()
        p.evaluate("() => document.getElementById('hsadd').click()")
        empty()
        submit(False)
        p.evaluate("() => document.querySelector('.hsdel').click()")
        mode('bank')
        data(bank="๑๒๓-๔-๕๖๗๘๙-๐")
        submit()
        assert p.locator('#privateDigits30').text_content().strip().endswith("7890")
        assert "1234567890" not in p.locator('#privateDigits30').text_content()
        mode('idcard')
        data(idcard="๐ ๐๐๐๐ ๐๐๐๐๐ ๐๐ ๐")
        submit()
        mode("love")
        assert p.input_value("#yy2")==""
        submit(False)
        data(sex2='m',dd2='30',mm2='2',yy2='2535',hh2='0',mi2='0',prov2='0')
        submit(False)
        data(dd2='29')
        submit()
        data(nick2='ตัวอย่าง')
        empty()
        mode('name')
        data(fname='ทดลอง')
        submit()
        saved=p.evaluate("localStorage.getItem('plk_mem')")
        mode('biz')
        assert p.input_value('#fname')==p.input_value('#dd')==''
        data(fname='ร้านทดลอง')
        birth('7')
        submit()
        assert saved==p.evaluate("localStorage.getItem('plk_mem')")
        mode('baby')
        assert p.input_value('#dd')==''
        data(lname='ตัวอย่าง')
        birth('9')
        mode('name')
        assert p.input_value('#fname')=='ทดลอง' and p.input_value('#dd')=='29'
        mode('biz')
        assert p.input_value('#fname')=='ร้านทดลอง' and p.input_value('#dd')=='7'
        mode('baby')
        assert p.input_value('#lname')=='ตัวอย่าง' and p.input_value('#dd')=='9'
        p.evaluate("() => document.getElementById('frmclr').click()")
        mode('name')
        assert p.input_value('#fname')==p.input_value('#dd')==''
        assert saved==p.evaluate("localStorage.getItem('plk_mem')")
        p.goto("https://offline.test/duang.html")
        p.wait_for_function("() => typeof PLKPAY !== 'undefined' && PLKPAY.isReady()")
        data(date='1992-02-29',time='08:30',prov='0')
        submit()
        assert p.input_value("#pdate1")=='' and p.locator("#result .paywall").count()
        data(date='1992-02-28')
        empty()
        data(pdate1='1992-02-29',pdate2='1991-03-07',ptime1='09:00',ptime2='10:25',pprov1='0',pprov2='0')
        p.evaluate("() => document.getElementById('pf').requestSubmit()")
        assert p.locator("#pres2 > *").count(),p.locator("#perr").text_content()
        data(pdate2='1991-03-08')
        assert not p.locator("#pres2 > *").count()
        assert not errors,errors[:3]
        print("Mobile forms passed, including Thai digits, stale results, profiles and both horoscope forms")
    finally:
        ctx.close()
