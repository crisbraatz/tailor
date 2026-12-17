import { expect } from "@playwright/test";
import { test } from "./fixtures";

test("the guided feature interview records choices, distinguishes speakers, completes delivery and restarts", async ({
  page,
  scanAccessibility,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/tailor/en/");
  const select = page.locator("#demo [data-demo-select]");
  await expect(select.locator("option")).toHaveCount(10);
  await select.selectOption("feature");
  const demo = page.locator('#demo [data-demo-scenario="feature"]');
  await expect(page.locator(".hero #demo")).toHaveCount(0);
  await expect(page.locator("#demo [data-demo-command]")).toHaveText(
    "tailor-add-feature",
  );
  const send = demo.locator("[data-demo-send]");
  const composer = demo.locator("[data-demo-composer]");
  await expect(send).toHaveAccessibleName("Send");
  await expect(composer).not.toBeEditable();
  const initialRequest = await composer.inputValue();
  expect(initialRequest).toContain("/tailor-add-feature");
  await send.click();
  await expect(composer).toHaveValue("");
  const transcript = demo.locator("[data-demo-transcript]");
  await expect(transcript).toContainText(initialRequest);

  const visitorEntry = transcript.locator('[data-speaker="visitor"]').first();
  const tailorEntry = transcript.locator('[data-speaker="tailor"]').first();
  await expect(visitorEntry).toBeVisible();
  await expect(tailorEntry).toBeVisible();
  const visitorColor = await visitorEntry
    .locator(".speaker-label")
    .evaluate((el) => getComputedStyle(el).color);
  const tailorColor = await tailorEntry
    .locator(".speaker-label")
    .evaluate((el) => getComputedStyle(el).color);
  expect(visitorColor).not.toBe(tailorColor);

  for (const choice of [
    "Ticket email (Recommended)",
    "First to join (Recommended)",
    "15 minutes (Recommended)",
    "One per fan + preview screens",
  ]) {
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
  await expect(transcript).toContainText("AC-2");
  await expect(demo.locator('[data-demo-stage="plan"]')).toHaveCount(0);
  const approve = demo.locator("[data-demo-approve]");
  await expect(approve).toHaveCount(1);
  await expect(approve).toBeVisible();
  await approve.click();
  await expect(demo.locator("[data-demo-complete]")).toBeVisible();
  await expect(demo.locator("[data-demo-stage]")).toHaveCount(8);
  for (const stage of [
    "Plan",
    "Skills loaded on demand",
    "Parallel implementation",
    "Tests catch a race condition",
    "Fix and rerun (attempt 1 of 2)",
    "Independent review & verification ledger",
    "Save",
  ]) {
    await expect(transcript).toContainText(stage);
  }
  await expect(demo).toContainText("feat: add a waitlist for sold-out sets");
  const verification = page.getByRole("region", {
    name: "How Tailor proves the waitlist works",
  });
  await expect(verification).toContainText("AC-1");
  await expect(verification).toContainText(
    "creates one offer for a duplicate cancellation",
  );
  await scanAccessibility();
  const plan = demo.locator('[data-demo-stage="plan"] details');
  await plan.locator("summary").click();
  await expect(
    plan.getByText(/AC-4 · Submitting twice with the same account/),
  ).toBeVisible();
  await demo.locator("[data-demo-restart]").click();
  await expect(demo.locator("[data-demo-complete]")).toBeHidden();
});

test("the hero tool hoop renders all verified tools without a pause control and honors reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/tailor/en/");
  const strip = page.locator(".hero-tools");
  await expect(strip).not.toContainText("OpenAI");
  await expect(strip.locator("[data-motion-control]")).toHaveCount(0);
  const row = strip.locator(".tools-list");
  await expect(row.locator("img").first()).toBeAttached();
  const openCode = strip.getByRole("img", { name: "OpenCode", exact: true });
  await expect(openCode).toBeVisible();
  await expect
    .poll(() =>
      openCode.evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);
  const hoop = strip.locator(".hoop-seam");
  await expect(hoop).toHaveCSS("animation-name", "stitch-orbit");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(hoop).toHaveCSS("animation-name", "none");
});

test("detects the OS, copies the selected installer and explains the first command", async ({
  page,
  context,
  browserName,
}) => {
  if (browserName === "chromium") {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  } else {
    // Firefox and WebKit require a user gesture to read the system clipboard.
    await page.addInitScript(() => {
      let text = "";
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText(value: string) {
            text = value;
            return Promise.resolve();
          },
          readText() {
            return Promise.resolve(text);
          },
        },
      });
    });
  }
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "platform", { value: "Win32" });
  });
  await page.goto("/tailor/en/");
  const install = page.locator("#install");
  await expect(install).toContainText(
    "If Git or Node.js LTS (22+) is missing, Tailor asks permission and installs it.",
  );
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
  await page.locator("#demo [data-demo-select]").selectOption("feature");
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
    demo.getByRole("button", { name: "In-app alert only", exact: true }),
  ).toBeVisible();
  const question = await demo.locator("[data-demo-status]").innerText();
  expect(question.startsWith(partialQuestion)).toBe(true);
  expect(partialQuestion.length).toBeLessThan(question.length);

  for (const choice of [
    "In-app alert only",
    "Fans without bookings first",
    "30 minutes",
    "One per ticket + auto-save",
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
    const hero = page.locator(".hero");
    await expect(
      hero.getByRole("heading", {
        name: "Stop guessing with AI. Ship software made to measure.",
      }),
    ).toBeVisible();
    const transcript = page.locator(
      '#demo [data-demo-scenario="scaffold"] [data-demo-transcript]',
    );
    await expect(
      transcript.getByText("Runnable foundation scaffolded", { exact: true }),
    ).toBeVisible();
    await expect(
      transcript.getByText("Project foundation saved", { exact: true }),
    ).toBeVisible();
    await expect(page.locator("#demo [data-demo-send]:visible")).toHaveCount(0);
  });
});

test("reset cancels the active typing turn and restores the prepared request", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await page.goto("/tailor/en/");
  await page.locator("#demo [data-demo-select]").selectOption("feature");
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
  await page.locator("#demo [data-demo-select]").selectOption("feature");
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

test("scaffold and status demos preserve independent workflow selection", async ({
  page,
  scanAccessibility,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tailor/en/");

  const select = page.locator("#demo [data-demo-select]");
  await expect(select).toHaveValue("scaffold");

  const demo = page.locator('[data-demo-scenario="scaffold"]');
  const composer = demo.locator("[data-demo-composer]");
  const send = demo.locator("[data-demo-send]");
  const initialRequest = await composer.inputValue();
  await send.click();
  for (const choice of [
    "Mobile web via QR (Recommended)",
    "Festival pass + set booking (Recommended)",
    "Single app + PostgreSQL (Recommended)",
    "Explore 3 logo directions (Recommended)",
    "Preview + production (Recommended)",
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
  await demo.getByRole("button", { name: "Restart session" }).click();
  await expect(composer).toHaveValue(initialRequest);

  await select.selectOption("status");
  await expect(page.locator("#demo [data-demo-command]")).toHaveText("tailor");
  const statusSend = page.locator("#demo [data-demo-send]");
  await statusSend.click();
  await page
    .locator("#demo")
    .getByRole("button", {
      name: "Full overview + next step (Recommended)",
      exact: true,
    })
    .click();
  await statusSend.click();
  await page
    .locator("#demo")
    .getByRole("button", { name: "Confirm decisions" })
    .click();
  await expect(page.locator("#demo [data-demo-complete]")).toContainText(
    "Status check complete (read-only)",
  );

  const workflow = page.locator("#process");
  const processSelect = workflow.locator("[data-process-select]");
  await expect(processSelect.locator("option")).toHaveCount(10);
  await expect(processSelect).toHaveValue("scaffold");

  const scaffoldPanel = workflow.locator('[data-process-panel="scaffold"]');
  await expect(scaffoldPanel.locator(".process-steps > li h3")).toHaveCount(6);
  await expect(scaffoldPanel).toContainText("Technology & style skills");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await workflow.evaluate((section) => {
    section.scrollIntoView({ block: "start" });
  });
  await scanAccessibility();

  await expect(
    workflow.getByRole("heading", { name: "How Tailor builds with you" }),
  ).toBeVisible();
  await expect(workflow.locator("#skills")).toContainText(
    "Technology & style skills",
  );
  await processSelect.selectOption("feature");
  await expect(workflow.locator("[data-process-command]")).toHaveText(
    "tailor-add-feature",
  );
  await expect(
    workflow.getByRole("heading", {
      name: "How the waitlist proves it sends one offer",
    }),
  ).toBeVisible();
  await expect(
    workflow.locator(".process-evidence:visible dt .benefit-icon"),
  ).toHaveCount(3);
  await processSelect.selectOption("remove");
  await expect(workflow.locator("[data-process-command]")).toHaveText(
    "tailor-remove-feature",
  );
  await expect(
    workflow.locator('[data-process-panel="remove"] .process-steps > li'),
  ).toHaveCount(4);
});

test("each command completes, resets and has an independent workflow", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/tailor/en/");
  const selector = page.locator("[data-demo-select]");
  const workflow = page.locator("[data-process-select]");
  const scenarios = await selector
    .locator("option")
    .evaluateAll((options) =>
      options.map((option) => option.getAttribute("value") ?? ""),
    );
  expect(new Set(scenarios).size).toBe(10);
  for (const scenario of scenarios) {
    await selector.selectOption(scenario);
    const demo = page.locator(`[data-demo-scenario="${scenario}"]`);
    const request = demo.locator("[data-demo-composer]");
    const original = await request.inputValue();
    const send = demo.locator("[data-demo-send]");
    const approve = demo.locator("[data-demo-approve]");
    const choice = demo.locator("[data-demo-options] button").first();
    await send.click();
    for (let question = 0; question < 10; question++) {
      await expect(choice.or(approve).filter({ visible: true })).toBeVisible();
      if (await approve.isVisible()) break;
      await choice.click();
      await send.click();
    }
    await approve.click();
    await expect(
      demo.locator("[data-demo-history] [data-demo-complete]"),
    ).toBeVisible();
    await workflow.selectOption(scenario);
    const panel = page.locator(`[data-process-panel="${scenario}"]`);
    await expect(panel.locator(".process-steps li").first()).toBeVisible();
    await expect(panel.locator(".process-evidence")).toBeVisible();
    await expect(page.locator("[data-process-command]")).toHaveText(
      await page.locator("[data-demo-command]").innerText(),
    );
    await demo.locator("[data-demo-restart]").click();
    await expect(request).toHaveValue(original);
    await expect(workflow).toHaveValue(scenario);
  }
});
