export const editablePages = [
  ["/", "Home"],
  ["/why-inspire", "Why Inspire"],
  ["/classes", "Classes"],
  ["/study-materials", "Study Materials"],
  ["/results", "Results"],
  ["/reviews", "Reviews"],
  ["/gallery", "Gallery"],
  ["/contact", "Contact"],
  ["/faq", "FAQ page"],
];

function topLevelSections(main) {
  return [...main.querySelectorAll("section")].filter((section) =>
    !section.parentElement.closest("section")
  );
}

function pathFrom(section, node) {
  const parts = [];
  let current = node;
  while (current && current !== section) {
    const parent = current.parentNode;
    if (!parent) return "";
    parts.unshift([...parent.childNodes].indexOf(current));
    current = parent;
  }
  return parts.join(".");
}

export function collectPageFields(main) {
  if (!main) return [];
  return topLevelSections(main).map((section, index) => {
    const title = section.querySelector("h1, h2, .kicker, .eyebrow")?.textContent?.trim()
      || section.getAttribute("aria-label")
      || `Section ${index + 1}`;
    const sectionKey = section.id ? `id:${section.id}` : `section:${index}`;
    const fields = [];
    const walker = main.ownerDocument.createTreeWalker(section, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const value = node.nodeValue || "";
      const original = node.__pageEditOriginal ?? value;
      if (original.trim().length < 2 || node.parentElement?.closest("script, style, svg, noscript, select, [data-page-edit-ignore], [data-page-edit-block]")
        || (section.id === "faq" && node.parentElement?.closest("details"))) continue;
      fields.push({
        key: `${sectionKey}/${pathFrom(section, node)}:text`,
        type: "text",
        label: original.trim().slice(0, 85),
        value,
        node,
      });
    }
    for (const image of section.querySelectorAll("img")) {
      if (image.closest("[data-page-edit-ignore]")) continue;
      if (section.id === "faq" && image.closest("details")) continue;
      const path = pathFrom(section, image);
      fields.push({
        key: `${sectionKey}/${path}:image`,
        type: "image",
        label: image.alt || "Section photo",
        value: image.getAttribute("src") || "",
        node: image,
      });
      fields.push({
        key: `${sectionKey}/${path}:alt`,
        type: "alt",
        label: `Photo description: ${image.alt || "Section photo"}`,
        value: image.alt,
        node: image,
      });
    }
    return { key: sectionKey, title, fields, node: section };
  });
}

const originalValues = new WeakMap();

export function applyPageEdits(main, page, edits) {
  const byKey = new Map(edits.filter((edit) => edit.page_path === page).map((edit) => [edit.field_key, edit]));
  for (const section of collectPageFields(main)) {
    for (const field of section.fields) {
      // An image has separate source and alt fields. React may also reuse a
      // node for new content, such as the next photo in the gallery viewer.
      if (!originalValues.has(field.node)) originalValues.set(field.node, new Map());
      const values = originalValues.get(field.node);
      if (!values.has(field.type)) values.set(field.type, { original: field.value, lastWritten: field.value });
      const state = values.get(field.type);
      if (field.value !== state.lastWritten) state.original = field.value;
      if (field.type === "text") field.node.__pageEditOriginal = state.original;
      const next = byKey.get(field.key)?.value ?? state.original;
      if (field.type === "text" && field.node.nodeValue !== next) field.node.nodeValue = next;
      if (field.type === "image") {
        if (next === "") field.node.dataset.pageEditHidden = "true";
        else {
          delete field.node.dataset.pageEditHidden;
          if (field.node.getAttribute("src") !== next) field.node.setAttribute("src", next);
        }
      }
      if (field.type === "alt" && field.node.alt !== next) field.node.alt = next;
      state.lastWritten = field.type === "image" && next === "" ? field.value : next;
    }
    if (byKey.has(`${section.key}/section:hidden`)) section.node.dataset.pageEditHidden = "true";
    else delete section.node.dataset.pageEditHidden;
    const blocks = edits.filter((edit) =>
      edit.page_path === page && edit.field_key.startsWith(`${section.key}/extra:`)
    );
    const container = section.node.querySelector(".hero-copy, .wrap") || section.node;
    for (const node of container.querySelectorAll("[data-page-edit-block]")) {
      if (!blocks.some((item) => item.field_key === node.dataset.pageEditBlock)) node.remove();
    }
    for (const block of blocks) {
      let node = [...container.querySelectorAll("[data-page-edit-block]")]
        .find((item) => item.dataset.pageEditBlock === block.field_key);
      if (!node) {
        node = main.ownerDocument.createElement("p");
        node.className = "page-edit-added";
        node.dataset.pageEditBlock = block.field_key;
        container.appendChild(node);
      }
      if (node.textContent !== block.value) node.textContent = block.value;
    }
  }
}
