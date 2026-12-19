import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("inspire_popup_seen", "yes"));
});

test("stream filters combine with year, survive reload, and reset when changing streams", async ({ page }) => {
  await page.goto("/study-materials");
  await expect(page.getByText("Study by class or stream", { exact: true })).toHaveCount(0);
  await expect(page.getByLabel("Class", { exact: true }).locator('option[value="MEC"]')).toHaveCount(0);
  await expect(page.getByLabel("Board", { exact: true }).locator("option")).toHaveText(["All boards", "CBSE", "SSC", "ICSE", "Cambridge", "Intermediate", "Board not specified"]);
  await page.getByLabel("Class", { exact: true }).selectOption("Inter 2nd");
  await page.getByLabel("Subject", { exact: true }).selectOption("MPC");
  const filter = page.getByLabel("Stream subject", { exact: true });
  await expect(filter.locator("option")).toHaveText(["All MPC subjects", "Maths-2A", "Maths-2B", "Physics", "Chemistry"]);
  await filter.selectOption("Physics");
  await expect(page.locator(".resource-card")).toHaveCount(1);
  await expect(page.locator(".resource-card")).toContainText("Physics");
  await expect(page.locator(".material-status")).toContainText("1 resource found");
  await page.reload();
  await expect(filter).toHaveValue("Physics");
  await page.getByLabel("Subject", { exact: true }).selectOption("MEC");
  await expect(filter).toHaveValue("");
  await expect(filter.locator("option")).toHaveText(["All MEC subjects", "Maths-2A", "Maths-2B", "Economics", "Commerce"]);
  await page.getByLabel("Class", { exact: true }).selectOption("Inter 1st");
  await expect(filter.locator("option")).toHaveText(["All MEC subjects", "Maths-1A", "Maths-1B", "Economics", "Commerce"]);
  await page.getByLabel("Subject", { exact: true }).selectOption("BiPC");
  await expect(filter.locator("option")).toHaveText(["All BiPC subjects", "Botany", "Zoology", "Physics", "Chemistry"]);
  await page.getByLabel("Subject", { exact: true }).selectOption("CEC");
  await expect(filter.locator("option")).toHaveText(["All CEC subjects", "Civics", "Economics", "Commerce"]);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(filter).toHaveCount(0);
  await expect(page.locator(".resource-card")).toHaveCount(8);
});

test("programme preserves both method sequences and public banners load without clipping", async ({ page }) => {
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
    await expect(photo).toHaveCSS("object-fit", "contain");
    await expect.poll(() => photo.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
    sources.push(await photo.getAttribute("src"));
  }
  expect(new Set(sources).size).toBe(sources.length);
  for (const width of [1440, 1100, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/");
    await expect(page.locator(".hero-framed-photo img")).toBeVisible();
    await expect(page.locator(".hero-framed-photo img")).toHaveCSS("object-fit", "contain");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.getByRole("button", { name: "Show classroom photo 2" }).click();
    await expect(page.locator(".hero-framed-photo img")).toHaveAttribute("src", /small-group-learning/);
    await page.getByRole("button", { name: "Show classroom photo 1" }).click();
    await expect(page.locator(".hero-framed-photo img")).toHaveAttribute("src", /hero-reference/);
    await page.screenshot({ path: `test-results/updated-home-${width}.png`, fullPage: false });
  }
});
