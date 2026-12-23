import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem("inspire_popup_seen", "yes"),
  );
});

const routes = [
  "/",
  "/why-inspire",
  "/classes",
  "/study-materials",
  "/results",
  "/reviews",
  "/gallery",
  "/contact",
];
for (const width of [1440, 390]) {
  test(`all public pages share navigation and fit a ${width}px viewport`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator("main h1")).toHaveCount(1);
      await expect(page.locator(".site-header .logo img:visible")).toBeVisible();
      if (width < 801)
        await page
          .getByRole("button", { name: "Open navigation menu" })
          .click();
      const nav = page.getByRole("navigation", { name: "Primary navigation" });
      await expect(nav.getByRole("link")).toHaveCount(8);
      await expect(nav.locator('a[aria-current="page"]')).toHaveCount(1);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      ).toBe(true);
      if (width < 801)
        await page
          .getByRole("button", { name: "Close navigation menu" })
          .click();
    }
    expect(errors).toEqual([]);
  });
}

test("appearance follows the device setting without visible theme controls", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("inspire_theme", "light"));
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator(".site-header .logo-image--dark")).toBeVisible();
  await expect(page.getByRole("button", { name: /^(auto|dark|light)$/i })).toHaveCount(0);

  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator(".site-header .logo-image--light")).toBeVisible();
});

test("navigation works client-side, supports history and legacy HTML links", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => (window.__navigationMarker = 1));
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Why Inspire?", exact: true })
    .click();
  await expect(page).toHaveURL(/\/why-inspire$/);
  await expect(page.locator("#why-us .features article")).toHaveCount(10);
  await expect(page.locator(".steps article")).toHaveCount(4);
  await expect(page.locator(".faq details").first()).toBeVisible();
  expect(await page.evaluate(() => window.__navigationMarker)).toBe(1);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/about");
  await expect(page).toHaveURL(/\/why-inspire$/);
  await page.goto("/faq.html");
  await expect(page).toHaveURL(/\/faq$/);
  await expect(
    page.getByRole("heading", { name: "Frequently Asked Questions" }),
  ).toBeVisible();
  await page.goto("/classes.html#schedule");
  await expect(page).toHaveURL(/\/classes#schedule$/);
  await expect(page.getByRole("table", { name: "Batch timings" })).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Tuition Classes" }),
  ).toBeVisible();
});

test("mobile menu closes after selecting a page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Gallery" })
    .click();
  await expect(page).toHaveURL(/\/gallery$/);
  await expect(
    page.getByRole("button", { name: "Open navigation menu" }),
  ).toHaveAttribute("aria-expanded", "false");
});

test("admin has a separate login page without project key fields", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("main").getByRole("heading", { name: "Admin panel" })).toHaveCount(0);
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Admin panel" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Admin email" })).toHaveValue("inspire@admin.com");
  await expect(page.getByLabel("Password")).toBeVisible();
  await expect(page.getByLabel("Supabase project URL")).toHaveCount(0);
  await expect(page.getByLabel("Publishable key")).toHaveCount(0);
  await expect(page.locator(".whatsapp-float, .mobilebar")).toHaveCount(0);
  const card = await page.locator(".admin-login").boundingBox();
  expect(Math.abs(card.x + card.width / 2 - 640)).toBeLessThan(35);
  const panel = page.locator(".admin-page");
  await expect(panel).toHaveAttribute("data-theme", "light");
  await page.screenshot({ path: "test-results/admin-light-desktop.png", fullPage: true });
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(panel).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(await page.locator(".site-header").evaluate((header) => getComputedStyle(header).backgroundColor)).toBe("rgb(17, 18, 20)");
  await page.screenshot({ path: "test-results/admin-dark-desktop.png", fullPage: true });
  await page.emulateMedia({ colorScheme: "light" });
  await expect(panel).toHaveAttribute("data-theme", "light");
  expect(await page.locator(".site-header").evaluate((header) => getComputedStyle(header).backgroundColor)).toBe("rgb(255, 255, 255)");
  await page.reload();
  await expect(panel).toHaveAttribute("data-theme", "light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(panel).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(panel).toHaveAttribute("data-theme", "light");
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await page.screenshot({ path: "test-results/admin-light-mobile.png", fullPage: true });
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(panel).toHaveAttribute("data-theme", "dark");
  await page.screenshot({ path: "test-results/admin-dark-mobile.png", fullPage: true });
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  expect(await page.getByRole("navigation", { name: "Primary navigation" }).evaluate((nav) => getComputedStyle(nav).backgroundColor)).toBe("rgb(17, 18, 20)");
  await page.getByRole("banner").getByRole("link", { name: /Inspire Educational Institutions.*home/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("authorized admin can review captured leads and switch to content", async ({ page }) => {
  let updatedLead;
  let savedContent;
  await page.addInitScript(() => {
    localStorage.setItem("sb-ruivtmstipexhnimktof-auth-token", JSON.stringify({
      access_token: "test-token",
      refresh_token: "test-refresh",
      token_type: "bearer",
      expires_in: 3600,
      expires_at: 4102444800,
      user: { id: "00000000-0000-4000-8000-000000000001", email: "inspire@admin.com", role: "authenticated", aud: "authenticated" },
    }));
  });
  const headers = { "access-control-allow-origin": "*", "access-control-expose-headers": "content-range" };
  await page.route("**/rest/v1/rpc/is_site_admin*", (route) => route.fulfill({ status: 200, contentType: "application/json", headers, body: "true" }));
  await page.route("**/rest/v1/site_content*", (route) => {
    if (route.request().method() === "POST") {
      savedContent = route.request().postDataJSON();
      return route.fulfill({ status: 201, contentType: "application/json", headers, body: "[]" });
    }
    return route.fulfill({ status: 200, contentType: "application/json", headers, body: "[]" });
  });
  await page.route("**/rest/v1/site_leads*", (route) => {
    if (route.request().method() === "PATCH") {
      updatedLead = route.request().postDataJSON();
      return route.fulfill({ status: 204, headers, body: "" });
    }
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { ...headers, "content-range": "0-0/1" },
      body: JSON.stringify([{
      id: "00000000-0000-4000-8000-000000000002",
      parent_name: "Test Parent",
      phone: "9876543210",
      student_class: "Class 10",
      subject: "Mathematics",
      preferred_time: "Call to discuss",
      source: "contact",
      status: "new",
      created_at: "2026-12-07T08:00:00Z",
      }]),
    });
  });
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Captured leads" })).toBeVisible();
  await expect(page.locator(".admin-lead-card")).toContainText("Test Parent");
  await expect(page.locator(".admin-lead-card")).toContainText("Mathematics");
  await page.locator(".admin-lead-actions select").selectOption("contacted");
  await expect(page.getByRole("status").filter({ hasText: "Lead updated" })).toBeVisible();
  expect(updatedLead).toEqual({ status: "contacted" });
  await page.screenshot({ path: "test-results/admin-dashboard.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 900 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await page.screenshot({ path: "test-results/admin-dashboard-mobile.png", fullPage: true });
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator(".admin-page")).toHaveAttribute("data-theme", "dark");
  await page.screenshot({ path: "test-results/admin-dashboard-mobile-dark.png", fullPage: true });
  await page.getByRole("button", { name: "Website content" }).click();
  await expect(page.getByRole("heading", { name: "Saved content" })).toBeVisible();
  const editor = page.locator(".admin-editor");
  await editor.locator("select").first().selectOption("paper");
  await editor.getByLabel("Title").fill("Class 10 FA1 Mathematics");
  await editor.locator(".admin-paper-fields select").first().selectOption("CBSE");
  await editor.locator(".admin-paper-fields select").nth(1).selectOption("10");
  await editor.getByLabel("Subject").fill("Mathematics");
  await editor.getByRole("button", { name: "Save content" }).click();
  await expect(editor.getByRole("alert")).toContainText("Choose a file before saving");
  await editor.locator("select").first().selectOption("result");
  await editor.getByLabel("Student name").fill("Example Student");
  await editor.getByLabel("Avatar style").selectOption("female");
  await editor.getByLabel("Class or level").fill("Class 10");
  await editor.getByLabel("Board or programme").fill("CBSE");
  await editor.getByLabel("Exam or result name").fill("Board examination");
  await editor.getByLabel("Exam year").fill("2026");
  await editor.getByLabel("Marks obtained").fill("482");
  await editor.getByLabel("Total marks").fill("500");
  await editor.getByRole("button", { name: "Save content" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Content saved" })).toBeVisible();
  expect(savedContent).toMatchObject({ kind: "result", gender: "female", class_level: "Class 10", board: "CBSE", exam_name: "Board examination", result_year: 2026, result_score: 482, result_total: 500 });
});

test("published student results show entered marks and matching avatars", async ({ page }) => {
  await page.route("**/rest/v1/site_content*", (route) => route.fulfill({
    status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" },
    body: JSON.stringify([
      { id: "result-a", kind: "result", title: "Example Student A", description: "", gender: "female", class_level: "Class 10", board: "CBSE", exam_name: "Board examination", result_year: 2026, result_score: 482, result_total: 500, published: true },
      { id: "result-b", kind: "result", title: "Example Student B", description: "", gender: "male", class_level: "Class 9", board: "ICSE", exam_name: "Annual exam", result_year: 2026, result_score: 450, result_total: 500, published: true },
    ]),
  }));
  await page.goto("/results");
  await expect(page.locator(".student-result")).toHaveCount(2);
  await expect(page.locator(".student-avatar--female")).toHaveCount(1);
  await expect(page.locator(".student-avatar--male")).toHaveCount(1);
  await expect(page.locator(".student-result").first()).toContainText("482");
  await expect(page.locator(".student-result").first()).toContainText("96.4%");
});

test("FAQ opens on hover, closes on leaving, and works by keyboard", async ({ page }) => {
  await page.goto("/faq");
  const item = page.locator(".faq details").first();
  const question = item.locator("summary");
  await expect(item).toHaveJSProperty("open", false);
  await question.hover();
  await expect(item).toHaveAttribute("open", "");
  await page.mouse.move(0, 0);
  await expect(item).toHaveJSProperty("open", false);
  await question.focus();
  await page.keyboard.press("Enter");
  await expect(item).toHaveAttribute("open", "");
  await page.keyboard.press("Enter");
  await expect(item).toHaveJSProperty("open", false);
});

test("study material filters work independently and PDFs open", async ({ page }) => {
  await page.goto("/classes");
  await expect(page.locator(".offering-card")).toHaveCount(3);
  await expect(page.getByRole("heading", { name: "High School Tuition", exact: true })).toBeVisible();
  await page.goto("/study-materials");
  await expect(page.locator(".resource-card")).toHaveCount(8);
  await page.getByRole("combobox", { name: "Class", exact: true }).click();
  await page.getByRole("option", { name: "Class 10", exact: true }).click();
  await expect(page.locator(".resource-card")).toHaveCount(3);
  await page.getByRole("combobox", { name: "Subject", exact: true }).click();
  await page.getByRole("option", { name: "Mathematics", exact: true }).click();
  await expect(page.locator(".resource-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Preview" }).click();
  await expect(page.getByRole("dialog").locator("iframe")).toHaveAttribute("src", /quadratic/);
  await page.keyboard.press("Escape");
  await page.getByRole("combobox", { name: "Board", exact: true }).click();
  await page.getByRole("option", { name: "CBSE", exact: true }).click();
  await expect(page.getByRole("heading", { name: "No resources match these filters" })).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.getByRole("combobox", { name: "Resource type", exact: true }).click();
  await page.getByRole("option", { name: "Important Questions", exact: true }).click();
  await expect(page.locator(".resource-card")).toHaveCount(2);
  await page.getByRole("searchbox", { name: "Search" }).fill("polynomials");
  await expect(page.locator(".resource-card")).toHaveCount(1);
  await expect(page).toHaveURL(/type=Important/);
});

test("published question papers appear in filters and the latest-paper notice", async ({ page }) => {
  await page.route("**/rest/v1/site_content*", (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    headers: { "access-control-allow-origin": "*" },
    body: JSON.stringify([{
      id: "00000000-0000-4000-8000-000000000010",
      kind: "paper",
      title: "Class 10 FA1 Mathematics",
      description: "Question paper",
      board: "CBSE",
      class_level: "10",
      subject: "Mathematics",
      image_url: "/materials/class-9-maths-polynomials-practice-questions.pdf",
      published: true,
      created_at: "2026-12-07T08:00:00Z",
    }]),
  }));
  await page.goto("/study-materials");
  await expect(page.getByText("New paper: Class 10 FA1 Mathematics")).toBeVisible();
  await expect(page.locator(".resource-card")).toHaveCount(9);
  await page.getByRole("combobox", { name: "Board", exact: true }).click();
  await page.getByRole("option", { name: "CBSE", exact: true }).click();
  await page.getByRole("combobox", { name: "Class", exact: true }).click();
  await page.getByRole("option", { name: "Class 10", exact: true }).click();
  await page.getByRole("combobox", { name: "Subject", exact: true }).click();
  await page.getByRole("option", { name: "Mathematics", exact: true }).click();
  await page.getByRole("combobox", { name: "Resource type", exact: true }).click();
  await page.getByRole("option", { name: "Question paper", exact: true }).click();
  await expect(page.locator(".resource-card")).toHaveCount(1);
  await expect(page.locator(".resource-card")).toContainText("FA1 Mathematics");
});
test("review cards loop without a visible scrollbar and respect reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1000, height: 900 });
  await page.goto("/reviews");
  await expect(page.locator(".review-card")).toHaveCount(8);
  await expect(
    page.locator('.review-card .stars[aria-label="4 out of 5 stars"]'),
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Read original review" }),
  ).toHaveCount(4);
  await page.locator(".review-grid").scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator(".review-grid").evaluate((node) => node.scrollLeft), { timeout: 5000 }).toBeGreaterThan(20);
  await page.getByRole("button", { name: "Next reviews" }).click();
  await expect
    .poll(() =>
      page.locator(".review-grid").evaluate((node) => node.scrollLeft),
    )
    .toBeGreaterThan(100);
  const afterNext = await page.locator(".review-grid").evaluate((node) => node.scrollLeft);
  await expect(
    page.getByRole("button", { name: "Play review scrolling" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Previous reviews" }).click();
  await expect
    .poll(() =>
      page.locator(".review-grid").evaluate((node) => node.scrollLeft),
    )
    .toBeLessThan(afterNext);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".pause-reviews")).toBeDisabled();
});

test("gallery filters and accessible photo viewer work", async ({ page }) => {
  await page.goto("/gallery");
  await expect(page.locator(".gallery-tile")).toHaveCount(4);
  await page.getByRole("button", { name: "Teaching", exact: true }).click();
  await expect(page.locator(".gallery-tile")).toHaveCount(1);
  await page
    .getByRole("button", { name: "Enlarge Guided study photo" })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect
    .poll(() =>
      page
        .getByRole("dialog")
        .locator("img")
        .evaluate((img) => img.naturalWidth),
    )
    .toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "All photos", exact: true }).click();
  await page.getByRole("button", { name: "Enlarge Classroom photo" }).click();
  await page.getByRole("button", { name: "Next photo" }).click();
  await expect(page.getByRole("dialog").getByRole("heading")).toHaveText(
    "Guided study",
  );
  await page.keyboard.press("Escape");
  await expect(page.locator("video")).toHaveCount(0);
});

test("enquiry validates and prepares a WhatsApp handoff without claiming a saved lead", async ({
  page,
}) => {
  await page.route("**/rest/v1/site_leads*", (route) => route.fulfill({
    status: 404,
    contentType: "application/json",
    body: JSON.stringify({ code: "PGRST205", message: "Table not found" }),
  }));
  await page.goto("/contact");
  await page.getByLabel("Parent’s name").fill("Test Parent");
  await page.getByLabel("Phone number").fill("9876543210");
  await page.getByLabel("Student’s class").selectOption("Class 10");
  await page
    .getByRole("combobox", { name: "Subject", exact: true })
    .selectOption("Mathematics");
  await page.getByLabel("Preferred time").selectOption("Call to discuss");
  await page.getByRole("button", { name: "Send enquiry", exact: true }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "press Send" }),
  ).toBeVisible();
  const url = await page.getByRole("link", { name: "Continue on WhatsApp" }).getAttribute("href");
  expect(decodeURIComponent(url)).toContain("Class: Class 10");
  expect(decodeURIComponent(url)).toContain("Subject: Mathematics");
});

test("enquiry shows field errors for invalid Indian contact details", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: "Send enquiry", exact: true }).click();
  await expect(page.getByText("Enter your name.")).toBeVisible();
  await expect(page.getByText("Enter a valid Indian mobile number", { exact: false })).toBeVisible();
  await expect(page.getByText("Choose your student's class.")).toBeVisible();
  await page.getByLabel("Parent’s name").fill("Asha Rao");
  await page.getByLabel("Phone number").fill("+1 9876543210");
  await page.getByRole("button", { name: "Send enquiry", exact: true }).click();
  await expect(page.getByLabel("Phone number")).toHaveAttribute("aria-invalid", "true");
  await page.getByLabel("Phone number").fill("9876543210");
  await page.getByLabel("Phone number").blur();
  await expect(page.getByLabel("Phone number")).toHaveValue("+91 98765 43210");
});

test("enquiry is saved privately when Supabase confirms the insert", async ({ page }) => {
  let submitted;
  await page.route("**/rest/v1/site_leads*", async (route) => {
    submitted = route.request().postDataJSON();
    await route.fulfill({ status: 201, contentType: "application/json", body: "" });
  });
  await page.goto("/contact");
  await page.getByLabel("Parent’s name").fill("Test Parent");
  await page.getByLabel("Phone number").fill("9876543210");
  await page.getByLabel("Student’s class").selectOption("Class 10");
  await page.getByRole("combobox", { name: "Subject", exact: true }).selectOption("Mathematics");
  await page.getByLabel("Preferred time").selectOption("Call to discuss");
  await page.getByRole("button", { name: "Send enquiry", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "has been saved" })).toBeVisible();
  expect(submitted).toMatchObject({
    parent_name: "Test Parent",
    phone: "+919876543210",
    student_class: "Class 10",
    subject: "Mathematics",
    source: "contact",
  });
});

test("enquiry still saves against the older ten-digit phone constraint", async ({ page }) => {
  const phones = [];
  await page.route("**/rest/v1/site_leads*", (route) => {
    phones.push(route.request().postDataJSON().phone);
    return route.fulfill(phones.length === 1 ? {
      status: 400,
      contentType: "application/json",
      body: JSON.stringify({ code: "23514", message: 'violates check constraint "site_leads_phone_check"' }),
    } : { status: 201, contentType: "application/json", body: "" });
  });
  await page.goto("/contact");
  await page.getByLabel("Parent’s name").fill("Asha Rao");
  await page.getByLabel("Phone number").fill("+91 98765 43210");
  await page.getByLabel("Student’s class").selectOption("Class 10");
  await page.getByLabel("Subject", { exact: true }).selectOption("Science");
  await page.getByLabel("Preferred time").selectOption("Call to discuss");
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByRole("status")).toContainText("has been saved");
  expect(phones).toEqual(["+919876543210", "9876543210"]);
});

test("enquiry popup saves its lead with the dialog source", async ({ page }) => {
  let submitted;
  await page.route("**/rest/v1/site_leads*", async (route) => {
    submitted = route.request().postDataJSON();
    await route.fulfill({ status: 201, contentType: "application/json", body: "" });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Enquire", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "tuition enquiry" });
  await dialog.getByLabel("Parent’s name").fill("Test Parent");
  await dialog.getByLabel("Phone number").fill("9876543210");
  await dialog.getByLabel("Student’s class").selectOption("Class 10");
  await dialog.getByRole("combobox", { name: "Subject", exact: true }).selectOption("Mathematics");
  await dialog.getByLabel("Preferred time").selectOption("Call to discuss");
  await dialog.getByRole("button", { name: "Send enquiry" }).click();
  await expect(dialog.getByRole("status")).toContainText("has been saved");
  expect(submitted.source).toBe("dialog");
});

test("desktop and mobile visual captures", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await page.screenshot({ path: "test-results/home-desktop.png" });
  await page.goto("/reviews");
  await page.screenshot({
    path: "test-results/reviews-desktop.png",
    fullPage: true,
  });
  await page.goto("/study-materials");
  await page.screenshot({
    path: "test-results/materials-desktop.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/why-inspire");
  await page.screenshot({
    path: "test-results/why-inspire-mobile.png",
    fullPage: true,
  });
});

