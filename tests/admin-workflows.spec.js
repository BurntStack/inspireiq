import { test, expect } from "@playwright/test";

async function adminSession(page, allowed = true) {
  await page.addInitScript(() => {
    sessionStorage.setItem("inspire_popup_seen", "yes");
    localStorage.setItem("sb-ruivtmstipexhnimktof-auth-token", JSON.stringify({
      access_token: "test-token", refresh_token: "test-refresh", token_type: "bearer",
      expires_in: 3600, expires_at: 4102444800,
      user: { id: "00000000-0000-4000-8000-000000000001", email: "inspire@admin.com", role: "authenticated", aud: "authenticated" },
    }));
  });
  await page.route("**/rest/v1/rpc/is_site_admin*", route => route.fulfill({ json: allowed }));
  await page.route("**/rest/v1/site_page_edits*", route => route.fulfill({ json: [] }));
  await page.route("**/auth/v1/logout*", route => route.fulfill({ status: 204 }));
}

test("admin creates, edits, publishes and deletes uploaded content, then signs out", async ({ page }) => {
  await adminSession(page);
  let rows = [];
  let uploads = 0;
  let removedMedia = 0;
  await page.route("**/rest/v1/site_leads*", route => route.fulfill({ json: [], headers: { "content-range": "*/0" } }));
  await page.route("**/rest/v1/site_content*", route => {
    const request = route.request();
    if (request.method() === "POST") rows.push({ id: "gallery-1", ...request.postDataJSON() });
    if (request.method() === "PATCH") rows = rows.map(row => ({ ...row, ...request.postDataJSON() }));
    if (request.method() === "DELETE") rows = [];
    return route.fulfill({ json: request.url().includes("published=eq.true") ? rows.filter(row => row.published) : rows });
  });
  await page.route("**/storage/v1/object/site-media**", route => {
    if (route.request().method() === "DELETE") removedMedia++;
    else uploads++;
    return route.fulfill({ json: {} });
  });
  await page.goto("/admin");
  await page.getByRole("button", { name: "Website content" }).click();
  const form = page.locator(".admin-editor");
  await form.getByLabel("Content type").selectOption("gallery");
  await form.getByLabel("Title", { exact: true }).fill("Test classroom photo");
  await form.locator("input[type=file]").setInputFiles("public/assets/reviews-learning.jpeg");
  await form.getByRole("button", { name: "Save content" }).click();
  await expect(page.getByRole("status")).toHaveText("Content saved.");
  expect(uploads).toBe(1);
  expect(rows[0].published).toBe(false);
  const saved = page.locator(".admin-list article");
  await saved.getByRole("button", { name: "Edit", exact: true }).click();
  await form.getByLabel("Title", { exact: true }).fill("Published classroom photo");
  await form.getByLabel("Publish on site").check();
  await form.getByRole("button", { name: "Save content" }).click();
  await expect(saved).toContainText("Published classroom photo");
  expect(rows[0].published).toBe(true);
  expect(uploads).toBe(1);
  page.on("dialog", dialog => dialog.accept());
  await saved.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Content deleted.");
  await expect(saved).toHaveCount(0);
  expect(removedMedia).toBe(1);
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page.locator(".admin-login")).toBeVisible();
});

test("admin updates and deletes enquiries", async ({ page }) => {
  await adminSession(page);
  let leads = [{ id: "lead-1", parent_name: "Test Parent", phone: "9876543210", student_class: "Class 10", subject: "Maths", preferred_time: "Call to discuss", source: "contact", status: "new", created_at: "2026-12-01T08:00:00Z" }];
  await page.route("**/rest/v1/site_content*", route => route.fulfill({ json: [] }));
  await page.route("**/rest/v1/site_leads*", route => {
    if (route.request().method() === "PATCH") leads = leads.map(lead => ({ ...lead, ...route.request().postDataJSON() }));
    if (route.request().method() === "DELETE") leads = [];
    return route.fulfill({ json: leads, headers: { "content-range": leads.length ? "0-0/1" : "*/0" } });
  });
  await page.goto("/admin");
  await page.locator(".admin-lead-actions select").selectOption("contacted");
  await expect(page.locator(".admin-status")).toHaveText("contacted");
  page.on("dialog", dialog => dialog.accept());
  await page.locator(".admin-lead-actions").getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("status")).toHaveText("Lead deleted.");
  await expect(page.locator(".admin-lead-card")).toHaveCount(0);
});

test("a signed-in account without admin permission cannot open the dashboard", async ({ page }) => {
  await adminSession(page, false);
  await page.route("**/rest/v1/site_content*", route => route.fulfill({ json: [] }));
  await page.goto("/admin");
  await expect(page.locator(".admin-login")).toBeVisible();
  await expect(page.locator(".admin-toolbar")).toHaveCount(0);
  await expect(page.locator(".admin-login [role=alert]")).toContainText("does not have admin access");
});
