import { expect } from "@playwright/test";
import { test } from "./fixtures";

test("the guided feature interview records choices, completes delivery and restarts", async ({
  page,
  scanAccessibility,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/tailor/en/");
  await page
    .locator("#demo")
    .getByRole("tab", { name: "Add a feature" })
    .click();
  const demo = page.locator('#demo [data-demo-scenario="feature"]');
  await expect(page.locator(".hero #demo")).toHaveCount(0);
  const send = demo.locator("[data-demo-send]");
  const composer = demo.locator("[data-demo-composer]");
  await expect(send).toHaveAccessibleName("Send");
  await expect(composer).not.toBeEditable();
  const initialRequest = await composer.inputValue();
  expect(initialRequest.length).toBeGreaterThan(0);
  await send.click();
  await expect(composer).toHaveValue("");
  const transcript = demo.locator("[data-demo-transcript]");
  await expect(transcript).toContainText(initialRequest);
  for (const choice of ["Email", "First to join", "15 minutes to claim"]) {
    await expect(send).toBeDisabled();
    const before = await transcript.innerText();
    await demo.getByRole("button", { name: choice, exact: true }).click();
    await expect(composer).toHaveValue(choice);
    expect(await transcript.innerText()).toBe(before);
    await send.click();
    await expect(composer).toHaveValue("");
    await expect(transcript).toContainText(choice);
  }
  await expect(demo.locator("[data-demo-stage]")).toHaveCount(1);
  await expect(transcript).toContainText("Interview summary");
  await expect(demo.locator('[data-demo-stage="plan"]')).toHaveCount(0);
  const approve = demo.locator("[data-demo-approve]");
  await expect(approve).toHaveCount(1);
  await expect(approve).toBeVisible();
  await approve.click();
  await expect(demo.locator("[data-demo-complete]")).toBeVisible();
  await expect(demo.locator("[data-demo-stage]")).toHaveCount(8);
  for (const stage of [
    "Plan",
    "Project skills",
    "Implementation",
    "Tests",
    "Fix and rerun",
    "Review",
    "Save",
  ]) {
    await expect(transcript).toContainText(stage);
  }
  await expect(demo).toContainText("feat: add a waitlist for sold-out sets");
  await scanAccessibility();
  await demo.locator("[data-demo-restart]").click();
  await expect(demo.locator("[data-demo-complete]")).toBeHidden();
});

test("the logos can be paused and resumed", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/tailor/en/");
  const strip = page.locator(".tools-band");
  await expect(strip).not.toContainText("OpenAI");
  await expect(strip.locator(".tools-inner button")).toHaveCount(0);
  const toggle = strip.locator("[data-motion-control]");
  const row = strip.locator(".tools-window");
  await expect(row.locator("img").first()).toBeAttached();
  await expect(toggle).toBeVisible();
  const trackState = () =>
    strip.evaluate((element) =>
      element
        .getAnimations({ subtree: true })
        .filter((animation) => animation instanceof CSSAnimation)
        .map((animation) => animation.playState),
    );
  await expect.poll(trackState).toContain("running");
  await row.click({ position: { x: 32, y: 24 } });
  await expect(toggle).not.toBeChecked();
  await expect.poll(trackState).not.toContain("running");
  await toggle.focus();
  await page.keyboard.press("Space");
  await expect.poll(trackState).toContain("running");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(trackState).not.toContain("running");
});

test("detects the OS, copies the selected installer and explains the first command", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "platform", { value: "Win32" });
  });
  await page.goto("/tailor/en/");
  const install = page.locator("#install");
  await expect(install.locator('[data-platform="windows"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(
    install.getByText(
      "irm https://raw.githubusercontent.com/crisbraatz/tailor/main/install.ps1 | iex",
      { exact: true },
    ),
  ).toBeVisible();
  await install.locator('[data-platform="linux"]').click();
  await expect(install.locator('[data-platform="linux"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await install.getByRole("button", { name: "Copy command" }).click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe(
      "curl -fsSL https://raw.githubusercontent.com/crisbraatz/tailor/main/install.sh | sh",
    );
  await expect(
    install.getByText("tailor", { exact: true }).first(),
  ).toBeVisible();
  for (const suffix of ["", "/.tailor"]) {
    await expect(
      page
        .locator(
          `a[href="https://github.com/crisbraatz/tailor/tree/gh-pages${suffix}"]`,
        )
        .first(),
    ).toBeVisible();
  }
});

test("installation links keep their destination clear of the fixed navigation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/tailor/en/");
  await page
    .locator('header a[href$="#install"]')
    .filter({ visible: true })
    .click();
  await expect(page).toHaveURL(/#install$/);
  const header = page.locator("header").first();
  const heading = page.locator("#install h2");
  await expect
    .poll(async () => {
      const nav = await header.boundingBox();
      const title = await heading.boundingBox();
      return Boolean(
        nav &&
        title &&
        nav.y >= -1 &&
        title.y >= nav.y + nav.height - 1 &&
        title.y < (page.viewportSize()?.height ?? 0),
      );
    })
    .toBe(true);
});

test("normal motion types the interview and scrolls only the transcript during delivery", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/tailor/en/");
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "smooth");
  await page
    .locator("#demo")
    .getByRole("tab", { name: "Add a feature" })
    .click();
  const demo = page.locator('#demo [data-demo-scenario="feature"]');
  const transcript = demo.locator("[data-demo-transcript]");
  const send = demo.locator("[data-demo-send]");
  await send.evaluate((button) => {
    button.scrollIntoView({ block: "center", behavior: "instant" });
  });
  const documentPosition = await page.evaluate(() => window.scrollY);
  const transcriptHeight = await transcript.evaluate(
    (element) => element.clientHeight,
  );

  await send.click();
  const typing = transcript.locator(".typing");
  await expect(typing).toHaveText(/\S/);
  const partialQuestion = await typing.innerText();
  await expect(
    demo.getByRole("button", { name: "In-app alert", exact: true }),
  ).toBeVisible();
  const question = await demo.locator("[data-demo-status]").innerText();
  expect(question.startsWith(partialQuestion)).toBe(true);
  expect(partialQuestion.length).toBeLessThan(question.length);

  for (const choice of [
    "In-app alert",
    "Fans without another booking first",
    "30 minutes to claim",
  ]) {
    await demo.getByRole("button", { name: choice, exact: true }).click();
    await send.click();
    expect(await page.evaluate(() => window.scrollY)).toBe(documentPosition);
  }
  const planApproval = demo.locator("[data-demo-approve]");
  await expect(planApproval).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBe(documentPosition);
  const approvalBounds = await planApproval.boundingBox();
  if (!approvalBounds) throw new Error("The approve button must be visible");
  await page.mouse.click(
    approvalBounds.x + approvalBounds.width / 2,
    approvalBounds.y + approvalBounds.height / 2,
  );
  await expect(demo.locator("[data-demo-complete]")).toBeVisible({
    timeout: 15000,
  });
  const viewport = await transcript.evaluate((element) => ({
    height: element.clientHeight,
    content: element.scrollHeight,
    scrollTop: element.scrollTop,
  }));
  expect(viewport.height).toBe(transcriptHeight);
  expect(viewport.content).toBeGreaterThan(viewport.height);
  expect(viewport.scrollTop).toBeGreaterThan(0);
  expect(viewport.content - viewport.height - viewport.scrollTop).toBeLessThan(
    8,
  );
  expect(await page.evaluate(() => window.scrollY)).toBe(documentPosition);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the example remains readable", async ({ page }) => {
    await page.goto("/tailor/en/");
    const transcript = page.locator(
      '#demo [data-demo-scenario="feature"] [data-demo-transcript]',
    );
    await expect(
      transcript.getByText("Implementation", { exact: true }),
    ).toBeVisible();
    await expect(
      transcript.getByText("Saved project memory", { exact: true }),
    ).toBeVisible();
    await expect(page.locator("#demo [data-demo-send]:visible")).toHaveCount(0);
    await expect(
      page.getByText("Project foundation saved", { exact: true }),
    ).toBeVisible();
  });
});

test("reset cancels the active typing turn and restores the prepared request", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await page.goto("/tailor/en/");
  await page
    .locator("#demo")
    .getByRole("tab", { name: "Add a feature" })
    .click();
  const demo = page.locator('#demo [data-demo-scenario="feature"]');
  const composer = demo.locator("[data-demo-composer]");
  const send = demo.locator("[data-demo-send]");
  const reset = demo.locator("[data-demo-restart]");
  const initialRequest = await composer.inputValue();
  await send.click();
  await expect(demo.locator(".typing")).toBeAttached();
  await reset.click();
  await expect(composer).toHaveValue(initialRequest);
  const transcript = demo.locator("[data-demo-transcript]");
  const initialTranscript = await transcript.innerText();
  await page.clock.runFor(2000);
  await expect(demo.locator(".typing")).toHaveCount(0);
  await expect(demo.locator("[data-demo-option]:visible")).toHaveCount(0);
  expect(await transcript.innerText()).toBe(initialTranscript);
  await expect(send).toBeEnabled();
});

test("fixed choices fit inside an equally tall mobile composer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/tailor/pt-br/");
  await page
    .locator("#demo")
    .getByRole("tab", { name: "Adicionar uma funcionalidade" })
    .click();
  const demo = page.locator('#demo [data-demo-scenario="feature"]');
  const send = demo.locator("[data-demo-send]");
  const field = demo.locator(".composer-field");
  await send.click();

  const choices = field.locator("[data-demo-option]");
  await expect(choices).toHaveCount(2);
  const fieldBounds = await field.boundingBox();
  const sendBounds = await send.boundingBox();
  const choiceBounds = await choices.first().boundingBox();
  expect(fieldBounds?.height).toBe(sendBounds?.height);
  expect(fieldBounds?.y).toBe(sendBounds?.y);
  if (!fieldBounds || !choiceBounds)
    throw new Error("The composer and choice must be rendered");
  expect(choiceBounds.y).toBeGreaterThanOrEqual(fieldBounds.y);
  expect(choiceBounds.y + choiceBounds.height).toBeLessThan(
    fieldBounds.y + fieldBounds.height,
  );
  await choices.first().click();
  await expect(send).toBeEnabled();
});

test("the scaffold demo and workflow tabs are independent and keyboard accessible", async ({
  page,
  scanAccessibility,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tailor/en/");

  const demoTabs = page.locator("#demo").getByRole("tablist");
  const processTabs = page.locator("#process").getByRole("tablist");
  const featureTab = demoTabs.getByRole("tab", { name: "Add a feature" });
  const scaffoldTab = demoTabs.getByRole("tab", { name: "Start a project" });
  const processScaffold = processTabs.getByRole("tab", {
    name: "Start a project",
  });
  for (const tabs of [demoTabs, processTabs]) {
    await expect(tabs.getByRole("tab")).toHaveText([
      "Start a project",
      "Add a feature",
    ]);
    await expect(tabs.getByRole("tab").first()).toHaveAttribute(
      "aria-selected",
      "true",
    );
  }
  await scaffoldTab.focus();
  await page.keyboard.press("ArrowRight");
  await expect(featureTab).toBeFocused();
  await expect(featureTab).toHaveAttribute("aria-selected", "true");
  await expect(processScaffold).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowLeft");
  await expect(scaffoldTab).toBeFocused();

  const demo = page.locator('[data-demo-scenario="scaffold"]');
  const composer = demo.locator("[data-demo-composer]");
  const send = demo.locator("[data-demo-send]");
  const initialRequest = await composer.inputValue();
  await send.click();
  for (const choice of [
    "Mobile website",
    "Festival pass and set reservations",
    "Preview and production",
  ]) {
    await demo.getByRole("button", { name: choice, exact: true }).click();
    await send.click();
  }
  await expect(demo.locator('[data-demo-stage="implementation"]')).toHaveCount(
    0,
  );
  await demo.getByRole("button", { name: "Confirm decisions" }).click();
  await expect(demo.locator("[data-demo-complete]")).toContainText(
    "chore: scaffold Encore Festival",
  );
  await scaffoldTab.focus();
  await page.keyboard.press("End");
  await expect(featureTab).toBeFocused();
  await page.keyboard.press("Home");
  await expect(demo.locator("[data-demo-complete]")).toBeVisible();
  await demo.getByRole("button", { name: "Restart session" }).click();
  await expect(composer).toHaveValue(initialRequest);

  const workflow = page.locator("#process");
  await processTabs.getByRole("tab", { name: "Start a project" }).click();
  const panel = workflow.getByRole("tabpanel", { name: "Start a project" });
  await expect(panel.getByRole("heading", { level: 3 })).toHaveCount(6);
  await expect(panel).toContainText("Global skills");
  await expect(panel).toContainText("Technology and style");
  await expect(panel).toContainText("Business skills");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await scanAccessibility();
});
