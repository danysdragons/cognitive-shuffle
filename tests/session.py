"""Run with Python Playwright and Chromium against the static app."""
import os
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    page = browser.new_page(viewport={"width": 390, "height": 844})
    errors = []
    page.on("pageerror", lambda error: errors.append(error))
    page.clock.install()
    page.set_default_timeout(3500)
    page.goto(os.environ.get("APP_URL","http://localhost:3000/"))
    click = page.click
    word = page.locator("h1").inner_text
    assert word() == "Lantern"
    click("#play")
    page.clock.fast_forward(10500)
    assert word() != "Lantern"
    click("#play")
    paused = page.inner_text("#elapsed")
    page.clock.fast_forward(12000)
    assert page.inner_text("#elapsed") == paused
    click("#play")
    page.clock.fast_forward(900000)
    assert word() == "Done"
    assert page.inner_text("#elapsed") == "15:00"
    click("#reset")
    assert page.inner_text("#elapsed") == "0:00"
    click("text=Mode")
    click("text=By letter")
    initial = word()[0]
    for _ in range(2):
        click("#next")
        assert word()[0] == initial
    click("#next")
    assert word()[0] != initial
    click("text=Mode")
    click("text=Custom")
    page.fill("textarea", "apple,Apple")
    click("#save")
    assert page.is_visible("textarea")
    page.fill("textarea", "fern, pond")
    click("#save")
    first = word()
    click("#next")
    assert {first,word()} == {"Fern","Pond"}
    click("text=Pace")
    click("text=Manual")
    click("text=Timer")
    page.get_by_text("5 min",exact=True).click()
    page.reload()
    assert page.inner_text("#total") == "5:00"
    first = word()
    assert first in ("Fern","Pond")
    click("#play")
    page.clock.fast_forward(60000)
    assert first == word()
    for width in (320,390,700,720,850,900,1366):
        page.set_viewport_size({"width":width,"height":740})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"),width
    click("text=Mode")
    click("text=Random")
    click("text=Pace")
    page.get_by_text("10 sec",exact=True).click()
    click("text=Mode")
    click("text=Seed word")
    page.fill("#seed", "c4ke")
    click("#save")
    assert page.is_visible("#seed")
    page.fill("#seed", "cake")
    click("#save")
    assert word() == "C"
    click("#play")
    page.clock.fast_forward(42000)
    assert word() == "C"
    for letter in "AKE":
        click("#next")
        assert word() == letter
    click("#next")
    assert "CAKE" not in page.inner_text("#label")
    click("#reset")
    assert word() == "C"
    page.reload()
    assert word() == "C"
    click("text=Mode")
    click("text=Switch")
    click("text=Timer")
    click("text=Untimed")
    assert page.is_hidden("progress")
    cue = page.inner_text("#hint")
    click("#play")
    page.clock.fast_forward(3700000)
    assert page.inner_text("#hint") != cue
    assert page.inner_text("#label") != "Session complete"
    click("text=Timer")
    page.get_by_text("1 min", exact=True).click()
    assert page.is_visible("progress")
    click("#play")
    page.clock.fast_forward(61000)
    assert word() == "Done"
    theme = page.get_attribute("#theme","title")
    click("#theme")
    page.reload()
    assert page.get_attribute("#theme","title") != theme
    assert not errors, errors
    browser.close()
    print("Session and layout checks passed")
