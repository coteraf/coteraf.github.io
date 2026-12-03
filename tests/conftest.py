import os
import pytest
from selenium import webdriver
from selenium.webdriver.chrome.options import Options

@pytest.fixture
def driver(request):
    options = Options()
    options.add_argument("--start-maximized")
    driver = webdriver.Chrome(options=options)
    driver.implicitly_wait(5)

    yield driver

    try:
        os.makedirs("tests/capturas", exist_ok=True)
        nombre_prueba = request.node.name
        ruta_captura = f"tests/capturas/{nombre_prueba}.png"
        driver.save_screenshot(ruta_captura)
    except Exception:
        pass

    try:
        driver.quit()
    except Exception:
        pass

@pytest.hookimpl(hookwrapper=True)
def pytest_runtest_makereport(item, call):
    pytest_html = item.config.pluginmanager.getplugin("html")
    outcome = yield
    report = outcome.get_result()
    extra = getattr(report, "extra", [])

    if report.when == "call":
        driver = item.funcargs.get("driver", None)
        if driver and pytest_html:
            try:
                screenshot_b64 = driver.get_screenshot_as_base64()
                extra.append(pytest_html.extras.image(screenshot_b64, mime_type="image/png"))
            except Exception:
                pass
        report.extra = extra