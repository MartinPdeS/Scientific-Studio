"""Compare the two installed Studios in Chromium using their actual project galleries."""

from contextlib import ExitStack
from pathlib import Path
import socket
import subprocess
import sys
import time
from urllib.request import urlopen
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[2]
output = Path("build/interfaces")
output.mkdir(parents=True, exist_ok=True)
measurements = {}
navigation_styles = {}
viewport_controls = {}
view_commands = {}
field_settings = {}
with sync_playwright() as runtime, ExitStack() as cleanup:
    browser = runtime.chromium.launch(args=["--enable-unsafe-swiftshader"])
    cleanup.callback(browser.close)
    context = browser.new_context(device_scale_factor=0.75)
    for project, module, example in [("MomentRT-Studio", "momentrt_studio", "Contact sensor"), ("OptiFEM-Studio", "optifem_studio", "Thermal vias"), ("OptiFEM-Studio", "optifem_studio", "Drifting plume")]:
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
        args = [sys.executable, "-m", module, "--port", str(port)]
        if module == "momentrt_studio":
            args.append("--no-browser")
        server = subprocess.Popen(args, cwd=root / project, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        cleanup.callback(server.wait, timeout=10)
        cleanup.callback(server.terminate)
        url = f"http://127.0.0.1:{port}/"
        for attempt in range(120):
            assert server.poll() is None, project
            try:
                urlopen(url, timeout=1).close()
                break
            except OSError:
                time.sleep(0.25)
        page = context.new_page()
        page.set_viewport_size({"width": 1440, "height": 920})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
        response = page.goto(url)
        assert response and response.ok and not errors, (project, response, errors)
        page.set_default_timeout(7000)
        if example == "Thermal vias":
            # MomentRT chose light mode on another port.
            page.get_by_role("button", name="Switch theme").wait_for()
            assert page.evaluate("document.documentElement.classList.contains('light')")
            page.get_by_role("button", name="Switch theme").click()
        page.locator(".example-search input:visible").first.fill(example)
        page.locator(".model:visible").first.click()
        rail = page.locator("button[data-studio-nav]:visible")
        rail.first.wait_for()
        assert page.locator("[data-studio-file]:visible").count() >= 3
        project += "-2D" if example == "Drifting plume" else "-3D"
        if example == "Thermal vias":
            assert page.get_by_label("Volume name").is_visible()
        else:
            assert page.locator(".studio-project:visible").count()
        assert page.locator(".activity-tabs:visible button").all_text_contents()[0] == "Console"
        sections = ["Model", "Compute", "Analyze"]
        if module == "momentrt_studio":
            sections.append("Advanced")
        assert page.locator(".waypoint:visible").all_text_contents() == sections
        history = page.locator(".bar-history:visible")
        assert history.locator("button svg").count() == 2
        assert history.get_by_role("button", name="Undo").is_disabled()
        assert history.get_by_role("button", name="Redo").is_disabled()
        toggle = page.locator(".inspector-toggle:visible")
        inspector = page.locator(".studio-inspector").first
        if module == "momentrt_studio":
            assert not page.locator("#visibility, #inspectorScroll > h3:visible").count()
        if example != "Drifting plume":
            geometry = page.get_by_role("group", name="Geometry tools", exact=True)
            names = geometry.locator("[data-tool]").evaluate_all("buttons=>buttons.map(b=>b.dataset.tool)")
            assert [name for name in names if name != "assembly"] == ["select", "snap", "measure"], (project, names)
            assert geometry.get_by_role("button", name="Select", exact=True).get_attribute("aria-pressed") == "true"
        header = page.locator("header.studio-bar:visible")
        for width in (1366, 1151, 1150, 901, 900, 711, 710, 390, 320):
            page.set_viewport_size({"width": width, "height": 860})
            logo = header.locator(".studio-home img:visible")
            assert logo.count() == 1, (project, width)
            assert logo.bounding_box()["width"] == (106 if width > 1150 else 29), (project, width)
            assert header.evaluate("el => el.scrollWidth <= el.clientWidth"), (project, width)
            files = header.locator(".file-actions").bounding_box()
            assert header.locator(".file-actions").evaluate("el => el.scrollWidth <= el.clientWidth"), (project, width)
            dock = page.locator(".studio-tool-dock:visible")
            assert dock.evaluate("el => el.scrollWidth <= el.clientWidth + 1"), (project, width)
            assert dock.bounding_box()["height"] == (45 if width > 900 else 39), (project, width)
            assert dock.bounding_box()["y"] > 430, (project, width)
            title = header.locator(".project-title").bounding_box()
            solve = header.locator(".model-actions .primary:visible").bounding_box()
            assert title["x"] + title["width"] <= solve["x"] + 1, (project, width)
            if width <= 710:
                assert files["y"] >= title["y"] + title["height"], (project, width)
            elif width <= 900:
                assert title["x"] + title["width"] <= files["x"] + 1, (project, width)
            else:
                assert files["x"] + files["width"] <= title["x"] + 1, (project, width)
        for width in (1440, 800, 390):
            page.set_viewport_size({"width": width, "height": 860})
            assert inspector.is_visible() and toggle.get_attribute("aria-expanded") == "true"
            panel = inspector.bounding_box()
            handle = toggle.bounding_box()
            assert abs(handle["x"] + handle["width"] - panel["x"]) <= 2, (project, panel, handle)
            assert 0 < panel["y"] + panel["height"] - handle["y"] - handle["height"] < 25
            toggle.click()
            assert not inspector.is_visible()
            page.set_viewport_size({"width": 1200, "height": 860})
            assert not inspector.is_visible() and toggle.get_attribute("aria-expanded") == "false"
            toggle.click()
            assert inspector.is_visible()
        page.set_viewport_size({"width": 1440, "height": 920})
        for action in ("python", "publish"):
            control = page.locator(f'button[data-action="{action}"]:visible')
            bounds = control.bounding_box()
            assert bounds["x"] + bounds["width"] <= 168 and bounds["y"] > 460, (project, action, bounds)
            control.click()
            dialog = page.locator("dialog[open]")
            dialog.wait_for()
            if action == "python":
                with page.expect_download() as exported:
                    dialog.get_by_role("button", name="Download .py").click()
                script = exported.value.path().read_text()
                compile(script, exported.value.suggested_filename, "exec")
            page.keyboard.press("Escape")
            dialog.wait_for(state="hidden")
        rail.first.focus()
        page.keyboard.press("ArrowDown")
        assert rail.nth(1).evaluate("button=>button===document.activeElement")
        page.keyboard.press("Home")
        assert rail.first.evaluate("button=>button===document.activeElement")
        page.keyboard.press("End")
        assert page.locator(".studio-navigation-actions [data-action=publish]:focus").count() == 1
        page.keyboard.press("ArrowDown")
        assert rail.first.evaluate("button=>button===document.activeElement")
        measurements[project] = []
        assert not page.get_by_role("button", name="Compact spacing").count()
        switch = page.get_by_role("button", name="Switch theme")
        for palette in ("standard", "light"):
            if palette == "light":
                switch.click()
            page.wait_for_timeout(350)
            assert page.evaluate("document.documentElement.classList.contains('light')") == (palette == "light")
            assert not page.locator("vite-error-overlay, nextjs-portal").count()
            navigation = page.get_by_role("group", name="Workspace", exact=True)
            assert navigation.get_attribute("class") == "studio-navigation"
            styles = navigation.evaluate("""nav => {
                const selectors = [".waypoint", "button[aria-pressed=true]", "button[data-action=publish]"];
                const keys = ["font", "padding", "gap", "color", "backgroundColor", "borderRadius",
                              "boxShadow", "transition", "height"];
                return selectors.map(selector => {
                    const style = getComputedStyle(nav.querySelector(selector));
                    return Object.fromEntries(keys.map(key => [key, style[key]]));
                });
            }""")
            assert styles == navigation_styles.setdefault(palette, styles), (project, palette, styles)
            color = page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--blue').trim()")
            assert color == ("#ffab5d" if palette == "standard" else "#994206"), (project, color)
            toolbar = page.get_by_role("group", name="Viewport controls", exact=True).first
            assert toolbar.evaluate("el => el.matches('.viewport-tools[data-floating]')")
            assert toolbar.bounding_box()["height"] == 39, project
            assert toolbar.locator("button").first.evaluate("button => getComputedStyle(button).height") == "27px"
            assert toolbar.locator("button[data-axis]").count() == (0 if example == "Drifting plume" else 4)
            assert toolbar.get_by_role("button", name="Snapshot" if example == "Drifting plume" else "Download plot as PNG").is_visible()
            assert not page.get_by_role("group", name="Field view", exact=True).count()
            if example != "Drifting plume":
                controls = toolbar.locator("button").evaluate_all("""buttons => buttons.map(button => ({
                    label: button.getAttribute("aria-label"),
                    axis: button.dataset.axis,
                    pressed: button.getAttribute("aria-pressed") ?? button.getAttribute("aria-checked"),
                    height: button.offsetHeight
                })).filter(item => item.axis || ["Perspective projection", "Floor grid", "Domain frame",
                                              "Download plot as PNG"].includes(item.label))""")
                assert controls == viewport_controls.setdefault(palette, controls), (project, palette, controls)
                stage = page.locator('[data-studio-stage="geometry"]:visible').first
                assert "repeating-linear-gradient" not in stage.evaluate("el => getComputedStyle(el).backgroundImage")
                grid = page.get_by_role("button", name="Floor grid", exact=True)
                assert grid.get_attribute("aria-pressed") == "true"
                assert page.get_by_role("switch", name="Perspective projection").is_checked()
                assert page.get_by_role("button", name="Domain frame").get_attribute("aria-pressed") == "true"
                page.wait_for_timeout(300)
                assert page.locator(".orientation-axes:visible").count() == 1
                assert page.locator(".orientation-axes:visible polygon").count() == 3
                if palette == "standard":
                    toolbar.locator('[data-axis="iso"]').click(modifiers=["Shift"])
                    menu = page.locator(".studio-view-menu:visible")
                    commands = menu.locator("button").all_inner_texts()
                    assert commands == view_commands.setdefault(palette, commands), (project, commands)
                    page.once("dialog", lambda dialog: dialog.accept("Test view"))
                    menu.get_by_text("Save view").click()
                    toolbar.locator('[data-axis="x"]').click()
                    page.wait_for_timeout(550)
                    page.keyboard.press("Shift+v")
                    menu.get_by_text("Previous view").click()
                    page.keyboard.press("Shift+v")
                    menu.get_by_text("Next view").click()
                    page.keyboard.press("Shift+v")
                    menu.locator("summary", has_text="Saved views").click()
                    menu.get_by_text("Test view", exact=True).click()
                    page.keyboard.press("Shift+v")
                    menu.get_by_text("Present fullscreen").click()
                    page.wait_for_function("() => !!document.fullscreenElement")
                    page.evaluate("document.exitFullscreen()")
                    page.wait_for_timeout(350)
                    page.keyboard.press("Shift+v")
                    with page.expect_download() as exported:
                        menu.get_by_text("Export SVG").click()
                    svg = exported.value.path().read_text()
                    assert svg.startswith("<svg ") and "data:image/png;base64," in svg
                    assert not menu.count()
                    page.keyboard.press("Shift+v")
                    menu.get_by_text("Probe", exact=True).click()
                    box = stage.bounding_box()
                    page.mouse.click(box["x"] + box["width"]/2, box["y"] + box["height"]/2)
                    pin = page.locator(".studio-view-pin:visible")
                    before = pin.bounding_box(timeout=4000)
                    page.mouse.wheel(0, -95)
                    page.wait_for_timeout(350)
                    after = pin.bounding_box()
                    assert all(abs(before[k]-after[k]) < 1 for k in ("x", "y")), (project, before, after)
                    page.keyboard.press("Shift+v")
                    menu.get_by_text("Clear annotations").click()
                    assert not pin.count()
                    page.keyboard.press("[")
                    if page.evaluate("typeof MediaRecorder !== 'undefined'"):
                        page.keyboard.press("Shift+v")
                        menu.get_by_text("Record up").click()
                        page.wait_for_timeout(600)
                        with page.expect_download() as video:
                            page.locator(".studio-stop-recording").click()
                        assert video.value.path().stat().st_size > 1000
                assert not page.locator(".axis-label").count()
                page.screenshot(path=output / f"{project}-floor-{palette}.png")
                grid.click()
                assert grid.get_attribute("aria-pressed") == "false"
                grid.click()
            measurements[project].append(rail.first.bounding_box()["height"])
            page.screenshot(path=output / f"{project}-{palette}.png")
        switch.click()
        assert not inspector.locator(".model-tree, #modelTree, #treeHeader, .float-handle").count()
        assert not page.locator('[aria-label="Pin sidebar"], [aria-label="Unpin sidebar"]').count()
        assert page.locator(".inspector-resize").is_visible()
        page.get_by_role("button", name="Search model commands").first.click()
        page.locator("dialog:visible input, .command-search:visible").first.wait_for(timeout=4000)
        page.keyboard.press("Escape")
        page.locator(".activity-tabs:visible button").first.click()
        assert page.locator(".activity-tabs:visible button").first.get_attribute("aria-expanded") == "true"
        for width in (1440, 1024, 900, 800, 390):
            page.set_viewport_size({"width": width, "height": 860})
            page.wait_for_timeout(250)
            page.screenshot(path=output / f"{project}-{width}.png")
            sidebar = page.locator(".studio-navigation:visible").first
            bounds = sidebar.bounding_box()
            assert bounds["x"] == 0 and bounds["width"] == 168, (project, width, bounds)
            assert rail.first.bounding_box()["height"] == 39
            assert rail.first.bounding_box()["y"] < rail.nth(1).bounding_box()["y"]
            assert sidebar.locator(".waypoint:visible").count() == len(sections)
            actions = sidebar.locator(".studio-navigation-actions > button")
            assert actions.evaluate_all("buttons => buttons.map(el => el.dataset.action)") == [
                "checks", "runs", "python", "publish",
            ]
            assert actions.evaluate_all("buttons => buttons.every(el => el.offsetHeight === 39)")
            publish = sidebar.locator('button[data-action="publish"]')
            assert publish.locator("span").is_visible()
            assert publish.bounding_box()["x"] + publish.bounding_box()["width"] <= bounds["width"]
            assert sidebar.evaluate("el => el.scrollWidth <= el.clientWidth + 1")
            clipped = rail.evaluate_all("""buttons => buttons.filter(button => {
                const rect = button.getBoundingClientRect()
                return rect.left < -1 || rect.right > innerWidth + 1
            }).map(button => button.textContent)""")
            assert not clipped, (project, width, clipped)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), (project, width)
        page.set_viewport_size({"width": 640, "height": 480})
        assert sidebar.evaluate("el => el.scrollHeight > el.clientHeight")
        publish.click(trial=True)
        assert rail.first.bounding_box()["height"] == 39
        rail.first.click(trial=True)
        page.set_viewport_size({"width": 800, "height": 850})
        page.get_by_role("button", name="Mesh", exact=True).first.click()
        for width in (1440, 800, 390):
            page.set_viewport_size({"width": width, "height": 850})
            assert inspector.is_visible(), project
            if example == "Thermal vias":
                panel = page.locator(".mesh-dock:visible").bounding_box()
                tools = page.locator(".studio-tool-dock:visible").bounding_box()
                assert (tools["y"] + tools["height"] <= panel["y"] or
                        panel["y"] + panel["height"] <= tools["y"]), (width, panel, tools)
        toggle.click()
        page.set_viewport_size({"width": 1440, "height": 920})
        assert not inspector.is_visible(), project
        toggle.click()
        rail.first.click()
        if example != "Drifting plume":
            page.set_viewport_size({"width": 1440, "height": 920})
            console = page.locator(".activity-tabs:visible button").first
            if console.get_attribute("aria-expanded") == "true":
                console.click()
            # Compare rendered controls after real solves, independent of field values.
            page.locator("#run" if module == "momentrt_studio" else ".bar .primary").click()
            views = page.get_by_role("group", name="Field view", exact=True)
            views.wait_for(timeout=90000)
            settings = page.get_by_role("tab", name="Plot", exact=True)
            panel = page.locator("#plot-settings:visible")
            for view in ("Surface", "Slice", "Clip", "Isosurface", "Volume", "Streamlines"):
                views.get_by_role("button", name=view, exact=True).click()
                settings.click()
                panel.wait_for()
                print(project, view, flush=True)
                if module == "momentrt_studio":
                    panel.get_by_label("Manual limits", exact=True).check()
                    assert panel.get_by_label("Minimum color limit", exact=True).is_visible()
                    assert panel.get_by_label("Maximum color limit", exact=True).is_visible()
                    panel.get_by_label("Manual limits", exact=True).uncheck()
                else:
                    limits = page.get_by_role("group", name="Color limits", exact=True)
                    assert limits.get_by_label("Lower color limit", exact=True).is_visible()
                    assert limits.get_by_label("Upper color limit", exact=True).is_visible()
                section = panel.get_by_text("Appearance", exact=True)
                section.click()
                assert not panel.get_by_label("Palette", exact=True).is_visible()
                section.click()
                if view in ("Slice", "Surface", "Clip"):
                    panel.get_by_label("Mesh overlay", exact=True).check()
                    panel.get_by_label("Mesh opacity", exact=True).fill("0.27")
                    panel.get_by_text("Reset mesh style").click()
                    assert panel.get_by_label("Mesh opacity", exact=True).input_value() == "0.55"
                if view == "Slice":
                    for label in ("Linked section", "Isolines", "Label isolines", "Domain maximum"):
                        panel.get_by_label(label, exact=True).check()
                    page.locator("canvas.cut-map:visible,#linkedSection:visible").wait_for()
                    if module == "momentrt_studio":
                        page.wait_for_function("() => scene.overlayMesh?.faces.length > 0")
                        assert page.evaluate("scene.linkedRenderer.gl.getError() === 0")
                    panel.get_by_label("Flux lines" if module == "momentrt_studio" else "Heat flux lines", exact=True).check()
                    panel.evaluate("el=>el.scrollTop=0")
                    page.screenshot(path=output / f"{project}-slice-settings.png")
                    panel.get_by_label("Linked section", exact=True).uncheck()
                if view == "Isosurface":
                    panel.get_by_label("Three levels", exact=True).check()
                if view == "Volume":
                    panel.get_by_label("Middle", exact=True).fill("0.4")
                if view == "Streamlines":
                    panel.get_by_role("combobox", name="Line density", exact=True).select_option("9")
                    panel.get_by_label("Animate direction", exact=True).check()
                    panel.get_by_label("Animate direction", exact=True).uncheck()
                # Per-material interpolation and source seeding need different input data.
                schema = panel.locator(".studio-field-settings > details").evaluate_all("""groups =>
                  groups.map(group => [group.querySelector("summary").textContent,
                    [...group.querySelectorAll("label")].filter(label => !label.closest(".field-objects"))
                    .map(label => [label.firstChild.textContent.trim(),label.querySelector("input,select")?.type,
                                   [...label.querySelectorAll("option")].map(o=>o.textContent)])
                    .filter(([name])=>!["Sampling","Flow","Region","Surface range","Direction arrows"].includes(name))
                    .map(([name,...rest])=>[name.endsWith(" lines")?"Vector lines":name,...rest])]).filter(([,controls])=>controls.length)""")
                assert schema == field_settings.setdefault(view, schema), (project, view, schema, field_settings[view])
                assert panel.evaluate("el=>el.scrollWidth<=el.clientWidth+1")
                page.keyboard.press("Escape")
            switch.click()
            if module == "momentrt_studio":
                page.locator("#back").click()
                page.locator("#browseStudies").click()
                page.locator(".snapshot").first.click()
            else:
                page.goto(url + "?study=thermal-vias")
            tabs = page.get_by_role("group", name="Study views")
            tabs.wait_for(timeout=5000)
            assert page.evaluate("document.documentElement.classList.contains('light')")
            page.wait_for_timeout(500)
            page.screenshot(path=output / f"{project}-study.png")
            tabs.get_by_text("Samples", exact=True).click()
            assert tabs.get_by_text("Samples", exact=True).get_attribute("aria-pressed") == "true"
            tabs.get_by_text("Dashboard", exact=True).click()
            workspace = page.locator("dialog[open]") if module == "optifem_studio" else page
            action = workspace.get_by_role("button", name="Start run", exact=True).bounding_box()
            assert action["x"] > 1200 and action["y"] < 60, (project, action)
            if module == "momentrt_studio":
                page.set_viewport_size({"width": 390, "height": 840})
                page.locator("#toggleParameters").click()
                assert page.locator("#inspector").is_visible()
                page.locator("#toggleParameters").click()
                assert page.locator("#studyBoard").is_visible()
                assert not page.locator("#inspector").is_visible()
            else:
                workspace.get_by_role("button", name="Switch theme").click()
        assert not errors, errors
        print(project, measurements[project], flush=True)
        page.close()
assert all(heights == [39, 39] for heights in measurements.values()), measurements
