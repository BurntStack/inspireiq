import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("inspire_popup_seen", "yes"));
});

async function choose(page, label, option) {
  await page.getByRole("combobox", { name: label, exact: true }).click();
  await page.getByRole("option", { name: option, exact: true }).click();
}

async function expectOptions(page, label, options) {
  const field = page.getByRole("combobox", { name: label, exact: true });
  await field.click();
  await expect(page.getByRole("option")).toHaveText(options);
  await field.press("Escape");
}

test("stream filters combine with year, survive reload, and reset when changing streams", async ({ page }) => {
  await page.goto("/study-materials");
  await expectOptions(page, "Board", ["All boards", "CBSE", "SSC", "ICSE", "Cambridge", "Intermediate", "Board not specified"]);
  await choose(page, "Class", "Inter 2nd");
  await choose(page, "Subject", "MPC");
  const filter = page.getByRole("combobox", { name: "Stream subject", exact: true });
  await expectOptions(page, "Stream subject", ["All MPC subjects", "Maths-2A", "Maths-2B", "Physics", "Chemistry"]);
  await choose(page, "Stream subject", "Physics");
  await expect(page.locator(".resource-card")).toHaveCount(1);
  await expect(page.locator(".resource-card")).toContainText("Physics");
  await page.reload();
  await expect(filter).toContainText("Physics");
  await choose(page, "Subject", "MEC");
  await expect(filter).toContainText("All MEC subjects");
  await expectOptions(page, "Stream subject", ["All MEC subjects", "Maths-2A", "Maths-2B", "Economics", "Commerce"]);
  await choose(page, "Class", "Inter 1st");
  await expectOptions(page, "Stream subject", ["All MEC subjects", "Maths-1A", "Maths-1B", "Economics", "Commerce"]);
  await choose(page, "Subject", "BiPC");
  await expectOptions(page, "Stream subject", ["All BiPC subjects", "Botany", "Zoology", "Physics", "Chemistry"]);
  await choose(page, "Subject", "CEC");
  await expectOptions(page, "Stream subject", ["All CEC subjects", "Civics", "Economics", "Commerce"]);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(filter).toHaveCount(0);
  await expect(page.locator(".resource-card")).toHaveCount(8);
});

test("material dropdown opens downward and supports keyboard and dismissal", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/study-materials");
  const subject = page.getByRole("combobox", { name: "Subject", exact: true });
  await subject.click();
  await expect(page.getByRole("option", { name: "Physics", exact: true })).toHaveCount(0);
  const field = await subject.boundingBox();
  const list = await page.getByRole("listbox").boundingBox();
  expect(list.y).toBeGreaterThanOrEqual(field.y + field.height);
  await subject.press("ArrowDown");
  await subject.press("Enter");
  await expect(subject).toContainText("Mathematics");
  await expect(page).toHaveURL(/subject=Mathematics/);
  await subject.click();
  await subject.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await subject.click();
  await page.getByRole("heading", { name: "Find the right practice." }).click();
  await expect(page.getByRole("listbox")).toHaveCount(0);
});

test("programme preserves both method sequences and public banners fill their sections", async ({ page }) => {
  await page.goto("/results");
  const cards = page.locator(".programme-story-card");
  await expect(cards.nth(0).getByRole("heading")).toHaveText("Method 1");
  await expect(cards.nth(0).locator("li")).toHaveText(["Reading the lesson concepts (as per subject)", "Understanding the topic", "Detailed explanation of topics/concepts if not understood", "Maths direct practice (from school homework) Advanced chapters will also be covered based on the child's interest"]);
  await expect(cards.nth(1).getByRole("heading")).toHaveText("Method 2");
  await expect(cards.nth(1).locator("li")).toHaveText(["Learning Question & Answers", "Explanation of Q&A if not understood", "Chapter-end test after every lesson", "Written & Oral Tests (Compulsory)"]);
  const sources = [];
  for (const route of ["/why-inspire", "/classes", "/study-materials", "/reviews", "/gallery", "/contact", "/faq"]) {
    await page.goto(route);
    const photo = page.locator(".banner-photo");
    await expect(photo).toBeVisible();
    await expect(photo).toHaveCSS("object-fit", ["/study-materials", "/contact"].includes(route) ? "contain" : "cover");
    if (!["/study-materials", "/contact"].includes(route)) {
      const section = await page.locator(".photo-banner").boundingBox();
      const image = await photo.boundingBox();
      expect(image.width).toBeCloseTo(section.width, 0);
      expect(image.height).toBeCloseTo(section.height, 0);
    }
    await expect.poll(() => photo.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
    sources.push(await photo.getAttribute("src"));
  }
  expect(new Set(sources).size).toBe(sources.length);
  for (const width of [1440, 1100, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/");
    await expect(page.locator(".hero-framed-photo img")).toBeVisible();
    await expect(page.locator(".hero-framed-photo img")).toHaveCSS("object-fit", "cover");
    await expect(page.locator(".top")).toHaveCount(0);
    await expect(page.locator(".call-float")).toHaveAttribute("href", "tel:+919912342261");
    await expect(page.locator(".call-float")).toBeVisible();
    const hero = await page.locator(".hero").boundingBox();
    const image = await page.locator(".hero-framed-photo img").boundingBox();
    expect(image.width).toBeCloseTo(hero.width, 0);
    expect(image.height).toBeCloseTo(hero.height, 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.getByRole("button", { name: "Show classroom photo 2" }).click();
    await expect(page.locator(".hero-framed-photo img")).toHaveAttribute("src", /small-group-learning/);
    await page.getByRole("button", { name: "Show classroom photo 1" }).click();
    await expect(page.locator(".hero-framed-photo img")).toHaveAttribute("src", /hero-reference/);
    await page.screenshot({ path: `test-results/updated-home-${width}.png`, fullPage: false });
  }
});
