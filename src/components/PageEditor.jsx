import React, { useEffect, useRef, useState } from "react";
import { collectPageFields, editablePages } from "../lib/pageFields.js";

export default function PageEditor({ db, pageEdits }) {
  const frame = useRef(null);
  const [page, setPage] = useState("/");
  const [sections, setSections] = useState([]);
  const [sectionKey, setSectionKey] = useState("");
  const [fieldKey, setFieldKey] = useState("");
  const [value, setValue] = useState("");
  const [blockKey, setBlockKey] = useState("");
  const [blockText, setBlockText] = useState("");
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const section = sections.find((item) => item.key === sectionKey);
  const field = section?.fields.find((item) => item.key === fieldKey);
  const saved = pageEdits.edits.find((item) => item.page_path === page && item.field_key === fieldKey);
  const sectionHidden = pageEdits.edits.some((item) =>
    item.page_path === page && item.field_key === `${sectionKey}/section:hidden`
  );
  const blocks = pageEdits.edits.filter((item) =>
    item.page_path === page && item.field_key.startsWith(`${sectionKey}/extra:`)
  );

  function inspectPreview(attempt = 0) {
    const main = frame.current?.contentDocument?.getElementById("main-content");
    const found = collectPageFields(main).filter((item) => item.fields.length);
    if (found.length === 0 && attempt < 40) {
      window.setTimeout(() => inspectPreview(attempt + 1), 100);
      return;
    }
    setSections(found);
    const nextSection = found.find((item) => item.key === sectionKey) || found[0];
    setSectionKey(nextSection?.key || "");
    const nextField = nextSection?.fields.find((item) => item.key === fieldKey) || nextSection?.fields[0];
    setFieldKey(nextField?.key || "");
  }

  useEffect(() => {
    setValue(saved?.value ?? field?.value ?? "");
  }, [fieldKey, field?.value, saved?.value]);

  async function save(event) {
    event.preventDefault();
    if (!field) return;
    const file = new FormData(event.currentTarget).get("image");
    if (field.type !== "image" && !value.trim()) {
      setMessage("Enter some text before saving.");
      return;
    }
    if (field.type === "image" && !file?.size) {
      setMessage("Choose a photo to upload.");
      return;
    }
    setBusy(true);
    setMessage("");
    let uploadedPath;
    try {
      let next = value;
      if (field.type === "image") {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 52428800)
          throw new Error("Choose a JPEG, PNG or WebP photo smaller than 50 MB.");
        uploadedPath = `page-edits/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "-")}`;
        const { error: uploadError } = await db.storage.from("site-media").upload(uploadedPath, file);
        if (uploadError) throw uploadError;
        next = db.storage.from("site-media").getPublicUrl(uploadedPath).data.publicUrl;
      }
      const { error } = await db.from("site_page_edits").upsert({
        page_path: page,
        field_key: field.key,
        field_type: field.type,
        value: next,
        updated_at: new Date().toISOString(),
      }, { onConflict: "page_path,field_key" });
      if (error) throw error;
      await pageEdits.reload();
      setVersion((current) => current + 1);
      setMessage("Saved. The site now shows this change.");
    } catch (error) {
      if (uploadedPath) await db.storage.from("site-media").remove([uploadedPath]);
      setMessage(error.code === "PGRST205"
        ? "Run the updated supabase-setup.sql in Supabase to enable page editing."
        : error.message || "Could not save the change.");
    } finally {
      setBusy(false);
    }
  }

  async function restore() {
    if (!saved) return;
    setBusy(true);
    setMessage("");
    const { error } = await db.from("site_page_edits").delete()
      .eq("page_path", page).eq("field_key", fieldKey);
    if (error) setMessage(error.message);
    else {
      await pageEdits.reload();
      setVersion((current) => current + 1);
      setMessage("Original content restored.");
    }
    setBusy(false);
  }

  async function changeVisibility(key, type, hidden) {
    setBusy(true);
    setMessage("");
    const query = hidden
      ? db.from("site_page_edits").upsert({
          page_path: page,
          field_key: key,
          field_type: type,
          value: key.endsWith("/section:hidden") ? "hidden" : "",
          updated_at: new Date().toISOString(),
        }, { onConflict: "page_path,field_key" })
      : db.from("site_page_edits").delete().eq("page_path", page).eq("field_key", key);
    const { error } = await query;
    if (error) setMessage(error.code === "PGRST205"
      ? "Run the updated supabase-setup.sql in Supabase to enable page editing."
      : error.message);
    else {
      await pageEdits.reload();
      setVersion((current) => current + 1);
      setMessage(key.endsWith("/section:hidden")
        ? hidden ? "Section removed from the site." : "Section restored."
        : hidden ? "Selected content removed from the site." : "Original content restored.");
    }
    setBusy(false);
  }

  async function saveBlock(event) {
    event.preventDefault();
    if (!blockText.trim() || !sectionKey) {
      setMessage("Enter text for the new paragraph.");
      return;
    }
    setBusy(true);
    setMessage("");
    const { error } = await db.from("site_page_edits").upsert({
      page_path: page,
      field_key: blockKey || `${sectionKey}/extra:${crypto.randomUUID()}`,
      field_type: "text",
      value: blockText.trim(),
      updated_at: new Date().toISOString(),
    }, { onConflict: "page_path,field_key" });
    if (error) setMessage(error.code === "PGRST205"
      ? "Run the updated supabase-setup.sql in Supabase to enable page editing."
      : error.message);
    else {
      await pageEdits.reload();
      setVersion((current) => current + 1);
      setBlockKey("");
      setBlockText("");
      setMessage(blockKey ? "Paragraph updated." : "Paragraph added to this section.");
    }
    setBusy(false);
  }

  async function removeBlock(key) {
    setBusy(true);
    const { error } = await db.from("site_page_edits").delete()
      .eq("page_path", page).eq("field_key", key);
    if (error) setMessage(error.message);
    else {
      await pageEdits.reload();
      setVersion((current) => current + 1);
      if (blockKey === key) { setBlockKey(""); setBlockText(""); }
      setMessage("Paragraph removed.");
    }
    setBusy(false);
  }

  return (
    <div className="admin-page-editor">
      <div className="admin-section-heading">
        <div>
          <h2>Edit a <span>page section</span></h2>
          <p>Choose a page and section to edit, add, or remove text and photos. You can remove a whole section and restore original content later.</p>
        </div>
      </div>
      <div className="admin-page-edit-grid">
        <div className="admin-page-preview">
          <label>Page
            <select value={page} onChange={(event) => {
              setPage(event.target.value);
              setSections([]);
              setSectionKey("");
              setFieldKey("");
              setBlockKey("");
              setBlockText("");
              setMessage("");
            }}>
              {editablePages.map(([path, label]) => <option key={path} value={path}>{label}</option>)}
            </select>
          </label>
          <iframe
            ref={frame}
            title="Website page preview"
            src={`${page}?admin-preview=1&version=${version}`}
            onLoad={() => inspectPreview()}
          />
        </div>
        <div className="admin-page-edit-controls">
        <form className="enquiry-form admin-page-edit-form" onSubmit={save}>
          <label>Section
            <select value={sectionKey} onChange={(event) => {
              const next = sections.find((item) => item.key === event.target.value);
              setSectionKey(event.target.value);
              setFieldKey(next?.fields[0]?.key || "");
              setBlockKey("");
              setBlockText("");
              setMessage("");
            }}>
              {sections.map((item, index) => <option key={item.key} value={item.key}>{index + 1}. {item.title}</option>)}
            </select>
          </label>
          <label>Text or photo
            <select value={fieldKey} onChange={(event) => { setFieldKey(event.target.value); setMessage(""); }}>
              {section?.fields.map((item) => <option key={item.key} value={item.key}>
                {item.type === "image" ? "Photo" : item.type === "alt" ? "Photo description" : "Text"}: {item.label}
              </option>)}
            </select>
          </label>
          <div className="admin-section-visibility">
            <strong>{sectionHidden ? "This section is removed from the site." : "Whole section"}</strong>
            <button type="button" className="button outline" disabled={busy || !sectionKey}
              onClick={() => changeVisibility(`${sectionKey}/section:hidden`, "text", !sectionHidden)}>
              {sectionHidden ? "Restore section" : "Remove section from site"}
            </button>
          </div>
          {field?.type === "image" ? <>
            {saved?.value === ""
              ? <p className="admin-edited-note">This photo is removed from the site.</p>
              : <img className="admin-current-photo" src={saved?.value || field.value} alt="Current section photo" />}
            <label>Replace photo
              <input key={`${fieldKey}-${version}`} type="file" name="image" accept="image/jpeg,image/png,image/webp" />
            </label>
          </> : field && <label>{field.type === "alt" ? "Photo description" : "Text"}
            <textarea value={value} maxLength={5000} rows={field.type === "alt" ? 3 : 6}
              onChange={(event) => setValue(event.target.value)} />
          </label>}
          {saved && field?.type !== "image" && <p className="admin-edited-note">
            {saved.value === "" ? "This text is removed from the site." : "This field has a saved change."}
          </p>}
          <div className="actions">
            <button className="button orange" disabled={busy || !field}>{busy ? "Saving…" : "Save change"}</button>
            {field && ["text", "image"].includes(field.type) && saved?.value !== "" &&
              <button type="button" className="button outline" disabled={busy}
                onClick={() => changeVisibility(field.key, field.type, true)}>
                {field.type === "image" ? "Remove photo" : "Remove text"}
              </button>}
            {saved && <button type="button" className="button outline" disabled={busy} onClick={restore}>Restore original</button>}
          </div>
          <p role="status">{message}</p>
        </form>
        <form className="enquiry-form admin-page-block-form" onSubmit={saveBlock}>
          <h3>Add new text to this section</h3>
          <label>Paragraph
            <textarea value={blockText} maxLength={5000} rows={5}
              onChange={(event) => setBlockText(event.target.value)} />
          </label>
          <div className="actions">
            <button className="button orange" disabled={busy || !sectionKey}>{blockKey ? "Save paragraph" : "Add paragraph"}</button>
            {blockKey && <button type="button" className="button outline" onClick={() => { setBlockKey(""); setBlockText(""); }}>Cancel edit</button>}
          </div>
          {blocks.length > 0 && <div className="admin-added-blocks">
            <h4>Added text</h4>
            {blocks.map((block) => <article key={block.field_key}>
              <p>{block.value}</p>
              <div className="actions">
                <button type="button" className="button outline" disabled={busy} onClick={() => { setBlockKey(block.field_key); setBlockText(block.value); }}>Edit</button>
                <button type="button" className="button outline" disabled={busy} onClick={() => removeBlock(block.field_key)}>Delete</button>
              </div>
            </article>)}
          </div>}
        </form>
        </div>
      </div>
    </div>
  );
}
