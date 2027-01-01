"""Run the phone form against synthetic data with all network traffic blocked."""
from playwright.sync_api import expect
from report_mobile import ORIGIN, REPORT, decline_tracking, fits, offline, run_analysis


def check_form(browser):
    context = browser.new_context(
        viewport={"width": 360, "height": 780}, is_mobile=True, has_touch=True,
        locale="th-TH", timezone_id="Asia/Bangkok", service_workers="block",
        reduced_motion="reduce",
    )
    context.route("**/*", offline)
    try:
        page = context.new_page()
        page.set_default_timeout(12_000)
        check_phone_form_ux(page)
    finally:
        context.close()


def check_phone_form_ux(page):
    """Synthetic inputs only. Run in the offline test context before app mode."""
    page.goto(ORIGIN + "/")
    decline_tracking(page)
    page.evaluate("""() => localStorage.setItem('plk_mem',JSON.stringify({
        sex:'f',dd:'8',mm:'3',yy:'2538',hh:'8',mi:'23',notime:false,prov:'0',job:'ค้าขาย'
    }))""")
    loc = page.locator
    loc("#qkn").fill("0800000042")
    loc("#occupation").evaluate("d => d.open=true")
    loc("#workInput").fill("ครู")
    loc("#direct399").evaluate("a => a.click()")
    page.wait_for_url(REPORT + "#deep399")
    decline_tracking(page)
    expect(loc("#phone")).to_have_value("0800000042")
    expect(loc("#job")).to_have_value("ครู")
    expect(loc("#yy")).to_have_value("")
    expect(loc("#plkTryPhone")).to_have_count(0)
    assert page.evaluate("!sessionStorage.getItem('plkWorkOnce') && !sessionStorage.getItem('plkPh')")
    expect(loc("#uxUseSaved")).to_be_visible()
    loc("#uxUseSaved").evaluate("b => b.click()")
    expect(loc("#uxReview")).to_contain_text("ครู")
    expect(loc("#uxReview")).not_to_contain_text("ค้าขาย")
    expect(loc("#uxReview")).to_contain_text("08:23")
    expect(loc("#uxReview")).to_contain_text("1995")
    loc("#uxYearSwitch").evaluate("b => b.click()")
    expect(loc("#yy option:checked")).to_have_text("1995")
    expect(loc("#yy")).to_have_value("2538")
    fits(page, "#f", ("uxReview", "uxEditBirth", "uxYearSwitch", "uxEditJob", "job"))
    loc("#uxOtherPerson").evaluate("b => b.click()")
    for field in ("phone", "sex", "dd", "yy", "hh", "job"):
        expect(loc("#" + field)).to_have_value("")
    expect(loc("#uxReview")).to_be_empty()
    loc("#phone").fill("0800000043")
    for key, value in (("sex", "m"), ("dd", "19"), ("mm", "5"), ("yy", "2530"), ("prov", "0")):
        loc("#" + key).select_option(value=value)
    loc("#notime").evaluate("b => b.click()")
    expect(loc("#uxReview")).to_contain_text("ไม่ทราบเวลาเกิด")
    run_analysis(page)
    assert page.evaluate("JSON.parse(localStorage.getItem('plk_mem')).job") == "ค้าขาย"
    print("Mobile handoff, deliberate profile reuse, CE year and guest privacy passed")
