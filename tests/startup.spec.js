import { test, expect } from "@playwright/test";

test("all routes use the single React entry point", async ({
  page,
  request,
}) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() =>
    sessionStorage.setItem("inspire_popup_seen", "yes"),
  );
  for (const route of [
    "/",
    "/why-inspire",
    "/classes",
    "/study-materials",
    "/results",
    "/reviews",
    "/gallery",
    "/contact",
    "/faq",
  ]) {
    const response = await page.goto(route);
    expect(response.headers()["cache-control"]).toContain("no-store");
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.locator("#startup-status")).toHaveCount(0);
  }
  for (const name of [
    "index",
    "about",
    "why-inspire",
    "classes",
    "study-materials",
    "results",
    "reviews",
    "gallery",
    "contact",
    "faq",
  ]) {
    const html = await (await request.get(`/${name}.html`)).text();
    expect(html).toMatch(/src="\/src\/main\.jsx(?:\?[^\"]*)?"/);
  }
  expect(errors).toEqual([]);
});

test("failed module loading shows recovery instructions instead of a blank page", async ({
  page,
}) => {
  await page.route("**/src/main.jsx*", (route) => route.abort());
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Inspire Educational Institutions" }),
  ).toBeVisible();
  await expect(page.locator("#startup-help")).toBeVisible({ timeout: 10000 });
  await expect(page.locator("#startup-help")).toContainText("npm run dev");
});
