const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
const origin = new URL(process.env.PROCESSIQ_URL || "http://127.0.0.1:5173")
  .origin;
(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true }),
    context = await b.newContext({ viewport: { width: 1440, height: 900 } }),
    p = await context.newPage(),
    errors = [];
  p.setDefaultTimeout(3500);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  p.on("request", (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith(origin + "/"))
      errors.push(r.url());
  });
  const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click(),
    field = (n) => p.getByLabel(n).first(),
    fill = (n, v) => field(n).fill(v),
    see = (t) =>
      p.getByText(t, { exact: false }).first().waitFor({ state: "visible" }),
    body = () => p.locator("body").innerText();
  try {
    const fresh = await b.newContext({ viewport: { width: 390, height: 844 } });
    const visitor = await fresh.newPage();
    visitor.setDefaultTimeout(6000);
    visitor.on("pageerror", (e) => errors.push(e.message));
    await visitor.goto(origin + "/");
    await visitor.locator(".entry").getByText("Start a Project").click();
    await visitor.locator("dialog [name=name]").fill("Fresh project");
    await visitor.getByRole("button", { name: "Create project" }).click();
    await visitor.getByText("Analyze process").first().waitFor();
    assert.equal(await visitor.locator(".activity").count(), 0);
    const direct = visitor.url();
    await visitor.goto(origin + "/");
    await visitor.getByText("Continue Workspace").waitFor();
    assert.equal(
      await visitor.evaluate(() => document.documentElement.scrollWidth),
      390,
    );
    await visitor.goto(direct);
    await visitor.getByText("Analyze process").first().waitFor();
    await fresh.close();
    await p.goto(origin + "/");
    await see("Explore Live Demo");
    assert.equal(await p.getByText("Continue Workspace").count(), 0);
    assert.equal(await p.evaluate(() => localStorage.length), 0);
    await click("Explore Live Demo");
    await see("6/6 complete");
    await p.reload();
    await see("6/6 complete");
    const home = () => p.getByRole("link", { name: "ProcessIQ home" }).click();
    await home();
    await p.getByText("Continue Workspace").click();
    await click("Getting started");
    await see("Map the current process");
    await click("Getting started");
    await see("5/5 ready");
    await p.screenshot({ path: "purple.png", fullPage: true });
    await click("Projects");
    await see("All projects");
    await click("Explore Demo");
    await see("6/6 complete");
    await click("Financial Analysis");
    await see("Branch assumptions");
    await fill("Annual recurring", "9200");
    await see("$51,400.00");
    await home();
    await click("Explore Live Demo");
    await see("6/6 complete");
    await click("Financial Analysis");
    assert.equal(await field("Annual recurring").inputValue(), "9200");
    await fill("Annual recurring", "9000");
    await click("Dashboard");
    await click("Projects");
    await home();
    await p.locator(".entry").getByText("Start a Project").click();
    const input = (k) => p.locator("dialog [name=" + k + "]");
    assert.equal(
      await p.locator("dialog input,dialog select,dialog textarea").count(),
      2,
    );
    await input("name").fill("   ");
    await click("Create project");
    await input("name").fill("QA intake");
    await click("Create project");
    await click("Project Details");
    assert.equal(await input("status").inputValue(), "Active");
    assert.equal(await input("organization").inputValue(), "");
    await input("status").selectOption("Draft");
    await click("Save changes");
    await click("Dashboard");
    await p.locator("tbody").getByText("Draft", { exact: true }).waitFor();
    await see("0/5 ready");
    await see("Business problem not provided");
    await click("Edit QA intake");
    await input("status").selectOption("Active");
    await input("organization").fill("QA Operations");
    await click("Save changes");
    await p.reload();
    await see("QA Operations");
    await click("Open project");
    for (let [kind, name, m, w, r] of [
      ["End", "Finish", "0", "0", "0"],
      ["Task", "Review", "30", "90", "40"],
      ["Start", "Begin", "0", "0", "0"],
    ]) {
      await click("Add " + kind);
      await fill("Activity name", name);
      await fill("Responsible department", "Ops");
      if (kind === "Task") {
        await p.getByText("Activity data ·").click();
        await p.getByText("Review · Missing").click();
        await fill("Processing time", m);
        await fill("Waiting time", w);
        await fill("Hourly labor", r);
        await field("Activity mode").selectOption({ label: "Manual" });
      }
      if (kind !== "End")
        await field("Connect to").selectOption({
          label: kind === "Start" ? "Review" : "Finish",
        });
    }
    await see("3/3 complete");
    const second = await context.newPage();
    second.on("pageerror", (e) => errors.push(e.message));
    await second.goto(p.url());
    await second.getByText("Review", { exact: true }).first().click();
    await second.getByLabel("Description").first().fill("Second tab update");
    await click("Reload project");
    await p.getByText("Review", { exact: true }).first().click();
    assert.equal(await field("Description").inputValue(), "Second tab update");
    await second.close();
    await click("Analyze process");
    await see("90 min waiting");
    await see("$20");
    console.log("analysis passed");
    await click("Scenario Comparison");
    await click("New scenario");
    await fill("Scenario name", "Streamlined");
    await click("Create scenario");
    await click("Edit workflow");
    await p.getByText("Review", { exact: true }).first().click();
    await fill("Processing time", "15");
    await fill("Waiting time", "30");
    await p.getByText("Back to comparison", { exact: false }).click();
    await see("Streamlined");
    await see("50%");
    console.log((await body()).slice(-620));
    await click("Financial Analysis");
    await click("Complete assumptions ↗");
    assert.equal(await p.getByText("Branch assumptions").count(), 0);
    await p.getByText("Advanced assumptions").click();
    for (let [n, v] of [
      ["Annual transactions", "1000"],
      ["Implementation cost", "5000"],
      ["Annual recurring", "1000"],
      ["Other annual", "0"],
      ["Labor savings realized", "60"],
    ])
      await fill(n, v);
    await see("10,000");
    await p.locator(".recharts-cartesian-axis-tick-value").first().waitFor();
    const labels = await p
      .locator(
        ".recharts-cartesian-axis-tick-value,.recharts-cartesian-axis tspan,.recharts-legend-item-text",
      )
      .evaluateAll((items) =>
        items.map((el) => {
          const css = getComputedStyle(el);
          return [
            parseFloat(css.fontSize),
            el.namespaceURI.includes("svg") ? css.fill : css.color,
          ];
        }),
      );
    assert.ok(labels.length > 0);
    for (const [size, color] of labels) {
      assert.ok(size >= 12);
      const [r, g, b] = color
        .match(/[0-9]+/g)
        .map((v) => +v / 255)
        .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      assert.ok(
        (0.05 + 0.2126 * r + 0.7152 * g + 0.0722 * b) / 0.0595 >= 4.5,
        color,
      );
    }
    console.log("Chart labels", labels.length);
    await click("Use on dashboard");
    console.log((await body()).slice(0, 1000));
    for (const expected of ["$5,000.00", "200%", "12 mo", "250 hrs"])
      await see(expected);
    await click("Business Case");
    await see("Preview & export");
    for (const [section, marker] of [
      ["Projects", "All projects"],
      ["Dashboard", "Recent projects"],
      ["Process Builder", "Analyze process"],
      ["Process Analysis", "90 min waiting"],
      ["Scenario Comparison", "50%"],
      ["Financial Analysis", "12 mo"],
      ["Business Case", "Preview & export"],
    ]) {
      await click(section);
      await see(marker);
      if (["Business Case", "Financial Analysis"].includes(section))
        assert.equal(
          await field(
            section === "Business Case"
              ? "Business case scenario"
              : "Financial scenario",
          )
            .locator("option:checked")
            .textContent(),
          "Streamlined",
        );
    }
    await click("Scenario Comparison");
    await click("New scenario");
    await fill("Scenario name", "Second option");
    await click("Create scenario");
    await click("Process Analysis");
    await click("Financial Analysis");
    await see("Complete assumptions");
    await click("Prepare Business Case");
    await p.getByText("Complete inputs in Financial Analysis").click();
    await see("Complete assumptions");
    assert.equal(
      await field("Financial scenario").locator("option:checked").textContent(),
      "Second option",
    );
    await field("Financial scenario").selectOption({ label: "Streamlined" });
    await see("12 mo");
    await p.goBack();
    await see("Complete assumptions");
    await p.goForward();
    await see("12 mo");
    await click("Business Case");
    await see("Preview & export");
    assert.equal(await p.locator(".assumptions").count(), 0);
    await p.getByText("Review Financial Analysis").click();
    await see("12 mo");
    assert.equal(await p.locator(".case-editor").count(), 0);
    await click("Prepare Business Case");
    await see("Business problem missing in Project Details");
    await click("Project Details");
    await input("problem").fill("Backlog");
    await input("objective").fill("Shorter delays");
    await click("Save changes");
    await click("Refresh metrics");
    await fill("Narrative", "QA pilot review");
    await p.reload();
    await see("Preview & export");
    assert.equal(await field("Narrative").inputValue(), "QA pilot review");
    await p.getByText("Review Financial Analysis").click();
    await fill("Annual recurring", "1500");
    await see("$4,500.00");
    await p.reload();
    await see("$4,500.00");
    await click("Prepare Business Case");
    await click("Refresh metrics");
    assert.equal(await field("Narrative").inputValue(), "QA pilot review");
    await click("Preview & export");
    let [d] = await Promise.all([
      p.waitForEvent("download", { timeout: 15000 }),
      p.getByText("Export PDF").click({ timeout: 12000 }),
    ]);
    await d.saveAs(process.env.QA_PDF || "qa-reference.pdf");
    await click("Financial Analysis");
    await fill("Annual recurring", "1000");
    await see("$5,000.00");
    await home();
    await p.reload();
    await click("Explore Live Demo");
    await see("6/6 complete");
    await click("Dashboard");
    await see("4/5 ready");
    assert.equal(
      await p.evaluate(() => JSON.parse(localStorage.getItem("processiq.projects.v1")).filter(project => project.id === "demo").length),
      1,
    );
    await see("5,000");
    await see("250");
    await click("Local Workspace");
    const [backup] = await Promise.all([
      p.waitForEvent("download"),
      click("Export backup"),
    ]);
    const file = await backup.path();
    await click("Close");
    await click("Restore invoice demo");
    await click("Cancel");
    await click("Restore invoice demo");
    await click("Restore demo");
    await p.reload();
    await p.locator("tbody").getByText("QA intake", { exact: true }).waitFor();
    await see("4/5 ready");
    await see("5,000");
    await click("Delete QA intake");
    await click("Cancel");
    await see("QA Operations");
    await click("Delete QA intake");
    await click("Delete project");
    await p.reload();
    await see("51,600");
    assert.ok(!(await body()).includes("QA intake"));
    await see("2,400");
    console.log("Deletion and restored forecast verified");
    await click("Local Workspace");
    const upload = p.locator("input[type=file]");
    await upload.setInputFiles({
      name: "invalid.json",
      mimeType: "application/json",
      buffer: Buffer.from("{}"),
    });
    await see("Invalid or unsupported");
    await upload.setInputFiles(file);
    await see("1 to import");
    await click("Confirm import");
    await see("QA Operations");
    await see("5,000");
    await click("Local Workspace");
    await upload.setInputFiles(file);
    await see("0 to import");
    await click("Cancel");
    await click("Open project");
    await click("Business Case");
    await see("Preview & export");
    assert.equal(await field("Narrative").inputValue(), "QA pilot review");
    await click("Dashboard");
    await p.setViewportSize({ width: 390, height: 844 });
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      390,
    );
    assert.deepEqual(errors, []);
    console.log("PASS");
  } catch (e) {
    console.log(e.message, errors);
    process.exitCode = 1;
  } finally {
    await b.close();
  }
})();
