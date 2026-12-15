import React, { useEffect, useState } from "react";
import { defaultFaqs, faqPages } from "../lib/faqs.js";

export default function FaqEditor({ db, items, onChanged }) {
  const [page, setPage] = useState("/");
  const [presetId, setPresetId] = useState(defaultFaqs["/"][0].id);
  const [presetQuestion, setPresetQuestion] = useState("");
  const [presetAnswer, setPresetAnswer] = useState("");
  const [customId, setCustomId] = useState(null);
  const [customQuestion, setCustomQuestion] = useState("");
  const [customAnswer, setCustomAnswer] = useState("");
  const [order, setOrder] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const presets = defaultFaqs[page] || [];
  const preset = presets.find((item) => item.id === presetId) || presets[0];
  const savedPreset = items.find((item) =>
    item.kind === "faq" && item.page_path === page && item.preset_id === preset?.id
  );
  const custom = items.filter((item) =>
    item.kind === "faq" && !item.preset_id && (item.page_path === page || (!item.page_path && page === "/faq"))
  ).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

  useEffect(() => {
    setPresetQuestion(savedPreset?.title || preset?.question || "");
    setPresetAnswer(savedPreset?.description || preset?.answer || "");
  }, [page, presetId, savedPreset?.id, savedPreset?.title, savedPreset?.description]);

  function changePage(next) {
    setPage(next);
    setPresetId(defaultFaqs[next][0].id);
    setCustomId(null);
    setCustomQuestion("");
    setCustomAnswer("");
    setMessage("");
  }

  async function savePreset(event) {
    event.preventDefault();
    if (!presetQuestion.trim() || !presetAnswer.trim()) {
      setMessage("Enter both a question and an answer.");
      return;
    }
    setBusy(true);
    setMessage("");
    const row = {
      kind: "faq",
      page_path: page,
      preset_id: preset.id,
      title: presetQuestion.trim(),
      description: presetAnswer.trim(),
      sort_order: 0,
      published: true,
    };
    const query = savedPreset
      ? db.from("site_content").update(row).eq("id", savedPreset.id)
      : db.from("site_content").insert(row);
    const { error } = await query;
    if (error) setMessage(formatError(error));
    else { await onChanged(); setMessage("Existing FAQ updated."); }
    setBusy(false);
  }

  async function restorePreset() {
    if (!savedPreset) return;
    setBusy(true);
    const { error } = await db.from("site_content").delete().eq("id", savedPreset.id);
    if (error) setMessage(error.message);
    else { await onChanged(); setMessage("Original FAQ restored."); }
    setBusy(false);
  }

  async function saveCustom(event) {
    event.preventDefault();
    if (!customQuestion.trim() || !customAnswer.trim()) {
      setMessage("Enter both a question and an answer.");
      return;
    }
    setBusy(true);
    setMessage("");
    const row = {
      kind: "faq",
      page_path: page,
      preset_id: null,
      title: customQuestion.trim(),
      description: customAnswer.trim(),
      sort_order: Number(order) || 0,
      published: true,
    };
    const query = customId
      ? db.from("site_content").update(row).eq("id", customId)
      : db.from("site_content").insert(row);
    const { error } = await query;
    if (error) setMessage(formatError(error));
    else {
      await onChanged();
      setCustomId(null);
      setCustomQuestion("");
      setCustomAnswer("");
      setOrder(0);
      setMessage(customId ? "FAQ updated." : "New FAQ added.");
    }
    setBusy(false);
  }

  async function removeCustom(item) {
    if (!window.confirm(`Delete “${item.title}” from this page?`)) return;
    setBusy(true);
    const { error } = await db.from("site_content").delete().eq("id", item.id);
    if (error) setMessage(error.message);
    else {
      await onChanged();
      if (customId === item.id) setCustomId(null);
      setMessage("FAQ deleted.");
    }
    setBusy(false);
  }

  return (
    <div className="admin-faq-editor">
      <div className="admin-section-heading">
        <div><h2>Page <span>FAQs</span></h2><p>Each page has its own questions. Edit the prefilled answers or add new questions for the selected page.</p></div>
      </div>
      <label className="admin-faq-page">Choose page
        <select value={page} onChange={(event) => changePage(event.target.value)}>
          {faqPages.map(([path, title]) => <option key={path} value={path}>{title}</option>)}
        </select>
      </label>
      <div className="admin-faq-grid">
        <form className="enquiry-form" onSubmit={savePreset}>
          <h3>1. Edit an existing FAQ</h3>
          <label>Prefilled question
            <select value={preset?.id || ""} onChange={(event) => { setPresetId(event.target.value); setMessage(""); }}>
              {presets.map((item) => <option key={item.id} value={item.id}>{item.question}</option>)}
            </select>
          </label>
          <label>Question<input value={presetQuestion} maxLength={100} onChange={(event) => setPresetQuestion(event.target.value)} /></label>
          <label>Answer<textarea value={presetAnswer} maxLength={3000} rows={7} onChange={(event) => setPresetAnswer(event.target.value)} /></label>
          <div className="actions">
            <button className="button orange" disabled={busy}>Save existing FAQ</button>
            {savedPreset && <button type="button" className="button outline" disabled={busy} onClick={restorePreset}>Restore original</button>}
          </div>
        </form>
        <div>
          <form className="enquiry-form" onSubmit={saveCustom}>
            <h3>2. Add a new FAQ</h3>
            <label>Question<input value={customQuestion} maxLength={100} onChange={(event) => setCustomQuestion(event.target.value)} /></label>
            <label>Answer<textarea value={customAnswer} maxLength={3000} rows={7} onChange={(event) => setCustomAnswer(event.target.value)} /></label>
            <label>Display order<input type="number" min="0" max="999" value={order} onChange={(event) => setOrder(event.target.value)} /></label>
            <div className="actions">
              <button className="button orange" disabled={busy}>{customId ? "Save FAQ" : "Add FAQ"}</button>
              {customId && <button type="button" className="button outline" onClick={() => {
                setCustomId(null); setCustomQuestion(""); setCustomAnswer(""); setOrder(0);
              }}>Cancel edit</button>}
            </div>
          </form>
          <div className="admin-faq-added">
            <h3>Added FAQs on this page</h3>
            {custom.length === 0 && <p>No additional questions yet.</p>}
            {custom.map((item) => <article key={item.id}>
              <strong>{item.title}</strong>
              <p>{item.description}</p>
              <div className="actions">
                <button type="button" className="button outline" onClick={() => {
                  setCustomId(item.id); setCustomQuestion(item.title); setCustomAnswer(item.description); setOrder(item.sort_order || 0);
                }}>Edit</button>
                <button type="button" className="button outline" disabled={busy} onClick={() => removeCustom(item)}>Delete</button>
              </div>
            </article>)}
          </div>
        </div>
      </div>
      <p role="status">{message}</p>
    </div>
  );
}

function formatError(error) {
  return ["PGRST204", "42703"].includes(error.code)
    ? "Run the updated supabase-setup.sql in Supabase to enable page-specific FAQs."
    : error.message || "Could not save the FAQ.";
}
