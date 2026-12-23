import { test, expect } from "@playwright/test";

test("page edits preserve separate image descriptions and follow changing React content", async ({ page }) => {
  await page.goto("/");
  const result = await page.evaluate(async () => {
    const { applyPageEdits, collectPageFields } = await import("/src/lib/pageFields.js");
    const main = document.createElement("main");
    main.innerHTML = '<section id="sample"><h2>First photo</h2><img src="/first.jpg" alt="First description"></section>';
    applyPageEdits(main, "/sample", []);
    const image = main.querySelector("img");
    const initialAlt = image.alt;
    const fields = collectPageFields(main)[0].fields;
    const edits = fields.filter(field => field.type === "image" || field.type === "alt").map(field => ({
      page_path: "/sample", field_key: field.key, value: field.type === "image" ? "/replacement.jpg" : "Replacement description",
    }));
    applyPageEdits(main, "/sample", edits);
    const edited = [image.getAttribute("src"), image.alt];
    applyPageEdits(main, "/sample", []);
    const restored = [image.getAttribute("src"), image.alt];
    main.querySelector("h2").firstChild.nodeValue = "Second photo";
    image.setAttribute("src", "/second.jpg");
    image.alt = "Second description";
    applyPageEdits(main, "/sample", []);
    return { initialAlt, edited, restored, next: [main.querySelector("h2").textContent, image.getAttribute("src"), image.alt] };
  });
  expect(result).toEqual({
    initialAlt: "First description",
    edited: ["/replacement.jpg", "Replacement description"],
    restored: ["/first.jpg", "First description"],
    next: ["Second photo", "/second.jpg", "Second description"],
  });
});

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("inspire_popup_seen", "yes"));
});

test("published section edits replace text and retain the built-in original", async ({ page }) => {
  await page.goto("/");
  const target = await page.evaluate(async () => {
    const { collectPageFields } = await import("/src/lib/pageFields.js");
    const sections = collectPageFields(document.getElementById("main-content"));
    const field = sections.flatMap((section) => section.fields)
      .find((item) => item.type === "text" && item.value.includes("Every great future"));
    const image = sections.flatMap((section) => section.fields)
      .find((item) => item.type === "image" && item.value.includes("hero-reference.jpg"));
    return { key: field.key, original: field.value, imageKey: image.key, originalImage: image.value };
  });
  const headers = { "access-control-allow-origin": "*" };
  let editRows = [
    { page_path: "/", field_key: target.key, field_type: "text", value: "A new future starts here " },
    { page_path: "/", field_key: target.imageKey, field_type: "image", value: "/assets/outdoor-study.jpg" },
    { page_path: "/", field_key: `${target.key.split("/")[0]}/extra:test`, field_type: "text", value: "A new paragraph for this section." },
  ];
  await page.route("**/rest/v1/site_page_edits*", (route) => route.fulfill({
    status: 200, contentType: "application/json", headers,
    body: JSON.stringify(editRows),
  }));
  await page.reload();
  await expect(page.locator(".hero h1")).toContainText("A new future starts here");
  await expect(page.locator(".hero img[src='/assets/outdoor-study.jpg']")).toHaveCount(1);
  await expect(page.locator(".hero .page-edit-added")).toHaveText("A new paragraph for this section.");
  editRows = [
    { page_path: "/", field_key: target.key, field_type: "text", value: "" },
    { page_path: "/", field_key: target.imageKey, field_type: "image", value: "" },
  ];
  await page.reload();
  await expect(page.locator(".hero h1")).not.toContainText(target.original.trim());
  await expect(page.locator(".hero img[data-page-edit-hidden='true']")).toHaveCount(1);
  await expect(page.locator(".hero img[data-page-edit-hidden='true']")).toBeHidden();
  expect(await page.evaluate(async (key) => {
    const { collectPageFields } = await import("/src/lib/pageFields.js");
    return collectPageFields(document.getElementById("main-content"))
      .some((section) => section.fields.some((field) => field.key === key));
  }, target.key)).toBe(true);
  editRows.push({ page_path: "/", field_key: `${target.key.split("/")[0]}/section:hidden`, field_type: "text", value: "hidden" });
  await page.reload();
  await expect(page.locator(".hero")).toBeHidden();
  editRows = [];
  await page.reload();
  await expect(page.locator(".hero h1")).toContainText(target.original.trim());
  await expect(page.locator(`.hero img[src='${target.originalImage}']`)).toHaveCount(1);
  await expect(page.locator(".hero .page-edit-added")).toHaveCount(0);
});

test("FAQ changes appear only on their selected page", async ({ page }) => {
  const rows = [
    { id: "override-1", kind: "faq", page_path: "/", preset_id: "home-1", title: "Which classes are available?", description: "Updated home answer.", sort_order: 0, published: true },
    { id: "extra-1", kind: "faq", page_path: "/", preset_id: null, title: "Can I visit?", description: "Please book a visit.", sort_order: 1, published: true },
  ];
  await page.route("**/rest/v1/site_content*", (route) => route.fulfill({
    status: 200, contentType: "application/json",
    headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(rows),
  }));
  await page.goto("/");
  await expect(page.locator("#faq")).toContainText("Updated home answer.");
  await expect(page.locator("#faq")).toContainText("Can I visit?");
  await page.goto("/classes");
  await expect(page.locator("#faq")).not.toContainText("Can I visit?");
  await page.goto("/faq");
  await expect(page.locator("#faq")).not.toContainText("Can I visit?");
});

test("admin can select a section and edit a prefilled FAQ", async ({ page }) => {
  let savedEdit;
  let storedEdits = [];
  let savedFaq;
  let uploadedPhoto = false;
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
  await page.route("**/rest/v1/site_leads*", (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { ...headers, "content-range": "*/0" }, body: "[]" }));
  await page.route("**/rest/v1/site_content*", (route) => {
    if (route.request().method() === "POST") savedFaq = route.request().postDataJSON();
    return route.fulfill({ status: route.request().method() === "POST" ? 201 : 200, contentType: "application/json", headers, body: "[]" });
  });
  await page.route("**/rest/v1/site_page_edits*", (route) => {
    const method = route.request().method();
    if (method === "POST") {
      savedEdit = route.request().postDataJSON();
      storedEdits = storedEdits.filter((item) =>
        item.page_path !== savedEdit.page_path || item.field_key !== savedEdit.field_key
      ).concat(savedEdit);
    }
    if (method === "DELETE") {
      const url = new URL(route.request().url());
      const pagePath = url.searchParams.get("page_path")?.replace(/^eq\./, "");
      const fieldKey = url.searchParams.get("field_key")?.replace(/^eq\./, "");
      storedEdits = storedEdits.filter((item) => item.page_path !== pagePath || item.field_key !== fieldKey);
    }
    return route.fulfill({
      status: method === "POST" ? 201 : method === "DELETE" ? 204 : 200,
      contentType: "application/json", headers, body: method === "GET" ? JSON.stringify(storedEdits) : "[]",
    });
  });
  await page.route("**/storage/v1/object/site-media/**", (route) => {
    uploadedPhoto = true;
    return route.fulfill({ status: 200, contentType: "application/json", headers, body: "{}" });
  });
  await page.goto("/admin");
  await page.getByRole("button", { name: "Edit page sections" }).click();
  await expect(page.locator(".admin-page-edit-form select").first().locator("option")).not.toHaveCount(0);
  await page.locator(".admin-page-edit-form textarea").fill("Updated section wording");
  await page.getByRole("button", { name: "Save change" }).click();
  await expect(page.locator(".admin-page-edit-form")).toContainText("The site now shows this change");
  expect(savedEdit.page_path).toBe("/");
  expect(savedEdit.field_type).toBe("text");
  expect(savedEdit.value).toBe("Updated section wording");
  await page.getByRole("button", { name: "Remove text" }).click();
  await expect(page.locator(".admin-page-edit-form")).toContainText("Selected content removed");
  expect(savedEdit.field_type).toBe("text");
  expect(savedEdit.value).toBe("");
  await expect(page.locator(".admin-page-edit-form")).toContainText("This text is removed from the site");
  await page.getByRole("button", { name: "Restore original" }).click();
  await expect(page.locator(".admin-page-edit-form")).toContainText("Original content restored");

  const imageOption = await page.locator(".admin-page-edit-form select").nth(1).locator("option")
    .evaluateAll((options) => options.find((option) => option.value.endsWith(":image"))?.value);
  expect(imageOption).toBeTruthy();
  await page.locator(".admin-page-edit-form select").nth(1).selectOption(imageOption);
  await page.locator(".admin-page-edit-form input[type=file]").setInputFiles({
    name: "replacement.png",
    mimeType: "image/png",
    buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/B5kAAAAASUVORK5CYII=", "base64"),
  });
  await page.getByRole("button", { name: "Save change" }).click();
  await expect(page.locator(".admin-page-edit-form")).toContainText("The site now shows this change");
  expect(uploadedPhoto).toBe(true);
  expect(savedEdit.field_type).toBe("image");
  expect(savedEdit.value).toContain("/storage/v1/object/public/site-media/page-edits/");
  await page.getByRole("button", { name: "Remove photo" }).click();
  await expect(page.locator(".admin-page-edit-form")).toContainText("Selected content removed");
  expect(savedEdit.field_type).toBe("image");
  expect(savedEdit.value).toBe("");
  await expect(page.locator(".admin-page-edit-form")).toContainText("This photo is removed from the site");

  await page.getByRole("button", { name: "Remove section from site" }).click();
  await expect(page.locator(".admin-page-edit-form")).toContainText("Section removed from the site");
  expect(savedEdit.field_key).toContain("/section:hidden");
  await page.getByRole("button", { name: "Restore section" }).click();
  await expect(page.locator(".admin-page-edit-form")).toContainText("Section restored");

  await page.locator(".admin-page-block-form textarea").fill("A new admin paragraph.");
  await page.getByRole("button", { name: "Add paragraph" }).click();
  await expect(page.locator(".admin-page-edit-form")).toContainText("Paragraph added to this section");
  expect(savedEdit.field_key).toContain("/extra:");
  expect(savedEdit.value).toBe("A new admin paragraph.");

  await page.getByRole("button", { name: "Page FAQs" }).click();
  await page.locator(".admin-faq-grid > form").getByLabel("Answer").fill("Updated prefilled answer.");
  await page.getByRole("button", { name: "Save existing FAQ" }).click();
  await expect(page.locator(".admin-faq-editor")).toContainText("Existing FAQ updated");
  expect(savedFaq.kind).toBe("faq");
  expect(savedFaq.page_path).toBe("/");
  expect(savedFaq.preset_id).toBe("home-1");
  expect(savedFaq.description).toBe("Updated prefilled answer.");

  await page.getByLabel("Choose page").selectOption("/classes");
  const addForm = page.locator(".admin-faq-grid > div > form");
  await addForm.getByLabel("Question").fill("Is there a revision class?");
  await addForm.getByLabel("Answer").fill("Ask about the next revision batch.");
  await addForm.getByRole("button", { name: "Add FAQ" }).click();
  await expect(page.locator(".admin-faq-editor")).toContainText("New FAQ added");
  expect(savedFaq.page_path).toBe("/classes");
  expect(savedFaq.preset_id).toBeNull();
  expect(savedFaq.title).toBe("Is there a revision class?");
});
