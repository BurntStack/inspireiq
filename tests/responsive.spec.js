import { test, expect } from "@playwright/test";

const routes = ["/", "/why-inspire", "/classes", "/results", "/study-materials", "/reviews", "/gallery", "/contact", "/faq"];
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("inspire_popup_seen", "yes"));
  await page.route("**/rest/v1/site_content*", route => route.fulfill({ json: [] }));
  await page.route("**/rest/v1/site_page_edits*", route => route.fulfill({ json: [] }));
  await page.route("https://www.google.com/**", route => route.abort());
});

for (const viewport of [{ width: 1440, height: 900 }, { width: 1280, height: 720 }, { width: 768, height: 1024 }, { width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
  test(`heroes fit ${viewport.width} × ${viewport.height} without clipping content`, async ({ page }) => {
    await page.setViewportSize(viewport);
    for (const route of routes) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await page.evaluate(() => document.fonts.ready);
      const hero = page.locator("main > section").first();
      await expect(hero.locator("h1")).toBeVisible();
      if (route === "/results") await expect(hero.locator("img")).toHaveCount(0);
      else await expect.poll(() => hero.locator("img").first().evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
      const bounds = await hero.boundingBox();
      const header = await page.locator(".site-header").boundingBox();
      const peek = route === "/" ? 0 : viewport.width <= 800
        ? Math.min(220, Math.max(160, viewport.height * 0.24))
        : Math.min(200, Math.max(120, viewport.height * 0.2));
      expect(bounds.height).toBeGreaterThanOrEqual(viewport.height - header.height - peek - 1);
      expect(bounds.width).toBeLessThanOrEqual(viewport.width + 1);
      const heading = await hero.locator("h1").boundingBox();
      expect(heading.y).toBeGreaterThanOrEqual(bounds.y);
      expect(heading.y + heading.height).toBeLessThanOrEqual(bounds.y + bounds.height + 1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      // Inner pages expose the next section; Home still fills the viewport.
      if (viewport.height >= 720) {
        if (route === "/") expect(bounds.y + bounds.height).toBeCloseTo(viewport.height, 0);
        else expect(bounds.y + bounds.height).toBeLessThanOrEqual(viewport.height - 120);
      }
    }
  });
}

test("requested text, programme structure, and original photos are present", async ({ page }) => {
  await page.goto("/");
  const label = await page.locator(".hero-location-badge > span").nth(1).boundingBox();
  const location = await page.locator(".hero-location-name").boundingBox();
  expect(location.y).toBeGreaterThanOrEqual(label.y + label.height);
  await page.goto("/why-inspire");
  await expect(page.locator(".why-intro .kicker")).toHaveText("LEARN TO LEAD");
  await page.goto("/results");
  await expect(page.locator("main > section").first()).toHaveAttribute("id", "programme-hero");
  await expect(page.locator("main table")).toHaveCount(0);
  await expect(page.locator(".programme-schedule-cards article")).toHaveCount(6);
  await expect(page.locator("main h1")).toHaveCount(1);
  await page.goto("/reviews");
  await expect(page.locator(".banner-photo")).toHaveAttribute("src", "/assets/reviews-learning.jpeg");
  await page.goto("/contact");
  await expect(page.locator(".banner-photo")).toHaveAttribute("src", "/assets/contact-children.jpeg");
  await expect(page.locator(".banner-photo")).toHaveCSS("object-fit", "contain");
});

test("hero resizes when the latest-paper notice is dismissed", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.route("**/rest/v1/site_content*", route => route.fulfill({ json: [{ id: "paper", kind: "paper", title: "New practice paper", published: true }] }));
  await page.goto("/reviews");
  await expect(page.locator(".paper-notice")).toBeVisible();
  await expect.poll(async () => { const b = await page.locator(".page-hero").boundingBox(); return Math.round(b.y + b.height); }).toBe(720);
  await page.getByRole("button", { name: "Dismiss paper notice" }).click();
  await expect.poll(async () => { const b = await page.locator(".page-hero").boundingBox(); return Math.round(b.y + b.height); }).toBe(720);
});
