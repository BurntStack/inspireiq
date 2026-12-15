import React, { useCallback, useEffect, useState } from "react";
import { formatIndianMobile, normalizeIndianMobile, validateContentDraft } from "../lib/validation.js";
import PageEditor from "./PageEditor.jsx";
import FaqEditor from "./FaqEditor.jsx";

const emptyDraft = {
  id: null,
  kind: "hero",
  title: "",
  description: "",
  image_url: "",
  gender: "",
  board: "",
  class_level: "",
  subject: "",
  exam_name: "",
  result_year: "",
  result_score: "",
  result_total: "",
  rating: 5,
  source_url: "",
  sort_order: 0,
  published: false,
};

const labels = {
  hero: "Homepage photo",
  hero_mobile: "Mobile homepage photo",
  result: "Student achievement",
  review: "Owner-approved feedback",
  highlight: "Homepage highlight",
  paper: "Question paper",
  poster: "Why Inspire poster",
  video: "Promo video",
  gallery: "Gallery photo",
  why_feature: "Why Inspire feature",
  metric: "Verified student total",
  testimonial: "Student testimonial",
  review_summary: "Google rating snapshot",
};
const leadsPerPage = 20;

export default function Admin({ content, pageEdits, theme }) {
  const db = content.db;
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(Boolean(db));
  const [items, setItems] = useState([]);
  const [leads, setLeads] = useState([]);
  const [leadCount, setLeadCount] = useState(0);
  const [leadPage, setLeadPage] = useState(0);
  const [leadError, setLeadError] = useState("");
  const [activeTab, setActiveTab] = useState("leads");
  const [draft, setDraft] = useState(emptyDraft);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [formError, setFormError] = useState("");

  const loadItems = useCallback(async () => {
    if (!db) return;
    const { data, error } = await db
      .from("site_content")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) setStatus(error.message);
    else setItems(data || []);
  }, [db]);

  const loadLeads = useCallback(async (page = 0) => {
    if (!db) return;
    const { data, count, error } = await db
      .from("site_leads")
      .select("id,parent_name,phone,student_class,subject,preferred_time,source,status,created_at", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(page * leadsPerPage, (page + 1) * leadsPerPage - 1);
    if (error) {
      setLeadError("Leads could not load. Run the updated supabase-setup.sql in the Supabase SQL Editor.");
      return;
    }
    setLeads(data || []);
    setLeadCount(count || 0);
    setLeadPage(page);
    setLeadError("");
  }, [db]);

  useEffect(() => {
    if (!db) return;
    let active = true;
    async function verify(nextSession) {
      if (!nextSession) {
        if (active) {
          setSession(null);
          setItems([]);
          setLeads([]);
          setLeadCount(0);
          setChecking(false);
        }
        return;
      }
      const { data: allowed, error } = await db.rpc("is_site_admin");
      if (!active) return;
      if (error || !allowed) {
        await db.auth.signOut();
        setStatus(error ? "Admin setup is incomplete. Run supabase-setup.sql in the project SQL Editor." : "This account does not have admin access.");
        setSession(null);
      } else {
        setSession(nextSession);
        void loadItems();
        void loadLeads(0);
      }
      setChecking(false);
    }
    db.auth.getSession().then(({ data }) => verify(data.session));
    const { data } = db.auth.onAuthStateChange((event, nextSession) => {
      if (event === "SIGNED_OUT") void verify(null);
      if (event === "SIGNED_IN") setTimeout(() => void verify(nextSession), 0);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [db, loadItems, loadLeads]);

  async function signIn(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setStatus("");
    const values = Object.fromEntries(new FormData(form));
    const email = String(values.email || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("Enter a valid admin email address.");
      form.elements.email.focus();
      setBusy(false);
      return;
    }
    if (!values.password) {
      setStatus("Enter your password.");
      form.elements.password.focus();
      setBusy(false);
      return;
    }
    try {
      const { error } = await db.auth.signInWithPassword({ email, password: values.password });
      if (error) {
        setStatus(error.message.toLowerCase().includes("invalid") ? "Email or password is incorrect." : error.message);
        form.elements.password.value = "";
      } else form.reset();
    } catch {
      setStatus("Could not sign in. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function save(event) {
    event.preventDefault();
    if (!session) return;
    const form = event.currentTarget;
    const file = new FormData(form).get("media");
    const validationError = validateContentDraft(draft, file);
    if (validationError) {
      setFormError(validationError);
      return;
    }
    if (draft.kind === "why_feature" && !draft.id && items.filter((item) => item.kind === "why_feature").length >= 5) {
      setFormError("You can add up to five extra Why Inspire features.");
      return;
    }
    if (draft.kind === "review_summary" && !draft.id && items.some((item) => item.kind === "review_summary")) {
      setFormError("Edit the existing Google rating snapshot to keep one current record.");
      return;
    }
    if (draft.published && ["result", "review", "metric", "testimonial", "review_summary"].includes(draft.kind) && !form.elements.consent?.checked) {
      setFormError("Confirm you have permission to publish this content.");
      return;
    }
    setBusy(true);
    setStatus("");
    setFormError("");
    let uploadedPath = null;
    try {
      if (file?.size) {
        const allowed = draft.kind === "paper" ? ["application/pdf"] : ["video", "testimonial"].includes(draft.kind) ? ["video/mp4"] : ["image/jpeg", "image/png", "image/webp"];
        if (!allowed.includes(file.type) || file.size > 52428800)
          throw new Error("Choose a file in the requested format smaller than 50 MB.");
        uploadedPath = `${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "-")}`;
        const { error } = await db.storage.from("site-media").upload(uploadedPath, file);
        if (error) throw error;
      }
      if (["hero", "hero_mobile", "poster", "gallery", "paper"].includes(draft.kind) && !uploadedPath && !draft.image_url)
        throw new Error("Choose a file before saving.");
      if (draft.kind === "video" && !uploadedPath && !draft.image_url)
        throw new Error("Upload an MP4 or enter a video link.");
      const row = {
        kind: draft.kind,
        title: draft.title.trim() || labels[draft.kind],
        description: draft.description.trim(),
        image_url: uploadedPath
          ? db.storage.from("site-media").getPublicUrl(uploadedPath).data.publicUrl
          : draft.image_url || null,
        published: draft.published,
        gender: draft.kind === "result" ? draft.gender || null : null,
        board: ["paper", "result"].includes(draft.kind) ? draft.board.trim() || null : null,
        class_level: ["paper", "result"].includes(draft.kind) ? draft.class_level.trim() || null : null,
        subject: ["paper", "result"].includes(draft.kind) ? (draft.subject || "").trim() || null : null,
        rating: draft.kind === "review" ? Number(draft.rating) || 5 : null,
        source_url: ["review", "review_summary"].includes(draft.kind) ? (draft.source_url || "").trim() || null : null,
        sort_order: ["faq", "review", "why_feature", "metric", "testimonial"].includes(draft.kind) ? Number(draft.sort_order) || 0 : 0,
      };
      if (draft.kind === "result") Object.assign(row, {
        exam_name: draft.exam_name.trim(),
        result_year: Number(draft.result_year),
        result_score: Number(draft.result_score),
        result_total: Number(draft.result_total),
      });
      if (draft.kind === "metric") row.result_score = Number(draft.result_score);
      if (draft.kind === "review_summary") Object.assign(row, { result_score: Number(draft.result_score), result_total: Number(draft.result_total) });
      const query = draft.id
        ? db.from("site_content").update(row).eq("id", draft.id)
        : db.from("site_content").insert(row);
      const { error } = await query;
      if (error) throw error;
      if (uploadedPath && draft.image_url) {
        const oldPath = draft.image_url.split("/storage/v1/object/public/site-media/")[1];
        if (oldPath) await db.storage.from("site-media").remove([decodeURIComponent(oldPath)]);
      }
      await Promise.all([loadItems(), content.reload()]);
      setDraft(emptyDraft);
      form.reset();
      setStatus("Content saved.");
    } catch (error) {
      if (uploadedPath) await db.storage.from("site-media").remove([uploadedPath]);
      setFormError(error.code === "PGRST204" || error.code === "42703"
        ? "Result fields are missing in Supabase. Run the updated supabase-setup.sql in the SQL Editor, then try again."
        : error.message || "Could not save content. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete “${item.title}”?`)) return;
    setBusy(true);
    const { error } = await db.from("site_content").delete().eq("id", item.id);
    if (error) setStatus(error.message);
    else {
      const mediaPath = item.image_url?.split("/storage/v1/object/public/site-media/")[1];
      if (mediaPath) await db.storage.from("site-media").remove([decodeURIComponent(mediaPath)]);
      if (draft.id === item.id) setDraft(emptyDraft);
      await Promise.all([loadItems(), content.reload()]);
      setStatus("Content deleted.");
    }
    setBusy(false);
  }

  async function updateLeadStatus(lead, nextStatus) {
    setBusy(true);
    const { error } = await db.from("site_leads").update({ status: nextStatus }).eq("id", lead.id);
    if (error) setStatus(error.message);
    else {
      await loadLeads(leadPage);
      setStatus("Lead updated.");
    }
    setBusy(false);
  }

  async function deleteLead(lead) {
    if (!window.confirm(`Delete the enquiry from ${lead.parent_name}?`)) return;
    setBusy(true);
    const { error } = await db.from("site_leads").delete().eq("id", lead.id);
    if (error) setStatus(error.message);
    else {
      await loadLeads(leads.length === 1 && leadPage > 0 ? leadPage - 1 : leadPage);
      setStatus("Lead deleted.");
    }
    setBusy(false);
  }

  return (
    <section className={`section admin-page ${session ? "" : "admin-page--guest"}`} data-theme={theme.active}>
      <div className="wrap">
        <div className="admin-intro">
          <div className="admin-heading">
            <div className="kicker">INSPIRE CONTENT MANAGER</div>
            <h1>Admin panel</h1>
            <p>Manage enquiries and keep your website content current.</p>
          </div>
        </div>
        {!db ? (
          <p role="alert">Supabase is not configured. Add the VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY values to .env.local.</p>
        ) : checking ? (
          <p role="status">Checking admin access…</p>
        ) : !session ? (
          <form className="enquiry-form admin-login" onSubmit={signIn} noValidate>
            <span className="admin-login-mark" aria-hidden="true">✦</span>
            <h2>Sign in</h2>
            <p>Welcome back. Enter your admin account details.</p>
            {status && <p className="admin-form-message" role="alert">{status}</p>}
            <label>
              Admin email
              <input type="email" name="email" autoComplete="username" defaultValue="inspire@admin.com" required />
            </label>
            <label>
              Password
              <input type="password" name="password" autoComplete="current-password" required />
            </label>
            <button className="button orange" disabled={busy}>Sign in</button>
          </form>
        ) : (
          <>
            <div className="admin-toolbar">
              <p>Signed in as {session.user.email}</p>
              <button className="button outline" onClick={async () => {
                const { error } = await db.auth.signOut();
                setStatus(error ? error.message : "Signed out.");
              }}>Sign out</button>
            </div>
            <div className="admin-stats">
              <div><span>Enquiries</span><strong>{leadCount}</strong><small>Received through site forms</small></div>
              <div><span>Published content</span><strong>{items.filter((item) => item.published).length}</strong><small>Visible to visitors</small></div>
              <div><span>Draft content</span><strong>{items.filter((item) => !item.published).length}</strong><small>Ready for review</small></div>
            </div>
            <div className="admin-tabs" role="group" aria-label="Admin sections">
              <button type="button" aria-pressed={activeTab === "leads"} onClick={() => setActiveTab("leads")}>Enquiries</button>
              <button type="button" aria-pressed={activeTab === "content"} onClick={() => setActiveTab("content")}>Website content</button>
              <button type="button" aria-pressed={activeTab === "pages"} onClick={() => setActiveTab("pages")}>Edit page sections</button>
              <button type="button" aria-pressed={activeTab === "faqs"} onClick={() => setActiveTab("faqs")}>Page FAQs</button>
            </div>
            {activeTab === "leads" ? (
              <section className="admin-leads" aria-label="Enquiries">
                <div className="admin-section-heading">
                  <div><h2>Captured <span>leads</span></h2><p>Latest submissions from the contact page and enquiry popup.</p></div>
                  <button type="button" className="button outline" disabled={busy} onClick={() => loadLeads(leadPage)}>Refresh</button>
                </div>
                {leadError && <p role="alert" className="admin-alert">{leadError}</p>}
                {!leadError && leads.length === 0 && <div className="admin-empty">No enquiries have been submitted yet.</div>}
                <div className="admin-lead-grid">
                  {leads.map((lead) => <article className="admin-lead-card" key={lead.id}>
                    <div className="admin-lead-top">
                      <div><span className="admin-lead-source">{lead.source === "dialog" ? "Enquiry popup" : "Contact page"}</span><h3>{lead.parent_name}</h3></div>
                      <span className={`admin-status admin-status--${lead.status}`}>{lead.status}</span>
                    </div>
                    <dl>
                      <div><dt>Phone</dt><dd><a href={`tel:${normalizeIndianMobile(lead.phone) || lead.phone}`}>{formatIndianMobile(lead.phone)}</a></dd></div>
                      <div><dt>Class</dt><dd>{lead.student_class}</dd></div>
                      <div><dt>Subject</dt><dd>{lead.subject}</dd></div>
                      <div><dt>Preferred time</dt><dd>{lead.preferred_time}</dd></div>
                      <div><dt>Received</dt><dd>{new Date(lead.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</dd></div>
                    </dl>
                    <div className="admin-lead-actions">
                      <label>Status <select value={lead.status} disabled={busy} onChange={(event) => updateLeadStatus(lead, event.target.value)}>
                        <option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option>
                      </select></label>
                      <button type="button" disabled={busy} onClick={() => deleteLead(lead)}>Delete</button>
                    </div>
                  </article>)}
                </div>
                {leadCount > leadsPerPage && <div className="admin-pagination">
                  <button type="button" className="button outline" disabled={busy || leadPage === 0} onClick={() => loadLeads(leadPage - 1)}>Previous</button>
                  <span>Page {leadPage + 1} of {Math.ceil(leadCount / leadsPerPage)}</span>
                  <button type="button" className="button outline" disabled={busy || (leadPage + 1) * leadsPerPage >= leadCount} onClick={() => loadLeads(leadPage + 1)}>Next</button>
                </div>}
              </section>
            ) : activeTab === "pages" ? (
              <PageEditor db={db} pageEdits={pageEdits} />
            ) : activeTab === "faqs" ? (
              <FaqEditor db={db} items={items} onChanged={() => Promise.all([loadItems(), content.reload()])} />
            ) : (
            <div className="admin-layout">
              <form className="enquiry-form admin-editor" onSubmit={save} noValidate onChange={() => setFormError("")}>
                <h2>{draft.id ? "Edit content" : "Add content"}</h2>
                {formError && <p className="admin-form-message" role="alert">{formError}</p>}
                <label>
                  Content type
                  <select value={draft.kind} onChange={(event) => setDraft({ ...emptyDraft, kind: event.target.value })}>
                    {Object.entries(labels).map(([kind, label]) => <option key={kind} value={kind}>{label}</option>)}
                  </select>
                </label>
                {draft.kind === "highlight" && <label>Homepage highlight
                  <select value={draft.title} required onChange={(event) => setDraft({ ...draft, title: event.target.value })}>
                    <option value="">Choose a highlight</option>
                    {["Personal Attention", "Strong Fundamentals", "Regular Practice"].map((value) => <option key={value}>{value}</option>)}
                  </select>
                </label>}
                {!(["hero", "hero_mobile", "highlight"].includes(draft.kind)) && <label>
                  {draft.kind === "review" ? "Reviewer name" : draft.kind === "faq" ? "Question" : draft.kind === "result" ? "Student name" : draft.kind === "metric" ? "Metric label, such as Students passed" : draft.kind === "testimonial" ? "Student name or label" : "Title"}
                  <input value={draft.title} maxLength={100} required onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
                </label>}
                {!["hero", "hero_mobile", "paper", "poster", "gallery", "video", "review_summary"].includes(draft.kind) && <label>
                  {draft.kind === "faq" ? "Answer" : draft.kind === "review" ? "Exact review text" : draft.kind === "result" ? "Achievement note (optional)" : draft.kind === "metric" ? "Verified period or basis" : draft.kind === "testimonial" ? "Exact testimonial text" : "Description"}
                  <textarea value={draft.description} maxLength={3000} required={draft.kind !== "result"} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
                </label>}
                {draft.kind === "metric" && <label>Verified student total
                  <input type="number" min="0" max="99999" step="1" value={draft.result_score} onChange={(event) => setDraft({ ...draft, result_score: event.target.value })} />
                </label>}
                {draft.kind === "review_summary" && <div className="admin-paper-fields">
                  <p>Copy the current rating and count from the Google listing. Update this snapshot whenever they change.</p>
                  <label>Google rating<input type="number" min="0" max="5" step="0.1" value={draft.result_score} onChange={(event) => setDraft({ ...draft, result_score: event.target.value })} /></label>
                  <label>Review count<input type="number" min="0" step="1" value={draft.result_total} onChange={(event) => setDraft({ ...draft, result_total: event.target.value })} /></label>
                  <label>Checked on<input type="date" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label>
                  <label>Google listing link (optional)<input type="url" value={draft.source_url || ""} onChange={(event) => setDraft({ ...draft, source_url: event.target.value })} /></label>
                </div>}
                {draft.kind === "result" && <label>Avatar style
                  <select value={draft.gender} required onChange={(event) => setDraft({ ...draft, gender: event.target.value })}>
                    <option value="">Choose an avatar</option><option value="male">Male</option><option value="female">Female</option>
                  </select>
                </label>}
                {draft.kind === "result" && <fieldset className="admin-result-fields">
                  <legend>Student result details</legend>
                  <label>Class or level<input value={draft.class_level} maxLength={60} placeholder="Class 10" required onChange={(event) => setDraft({ ...draft, class_level: event.target.value })} /></label>
                  <label>Board or programme<input value={draft.board} maxLength={80} placeholder="CBSE" required onChange={(event) => setDraft({ ...draft, board: event.target.value })} /></label>
                  <label>Exam or result name<input value={draft.exam_name} maxLength={100} placeholder="Board examination" required onChange={(event) => setDraft({ ...draft, exam_name: event.target.value })} /></label>
                  <label>Subject (optional)<input value={draft.subject} maxLength={80} placeholder="Mathematics" onChange={(event) => setDraft({ ...draft, subject: event.target.value })} /></label>
                  <label>Exam year<input type="number" min="2000" max="2100" step="1" value={draft.result_year} required onChange={(event) => setDraft({ ...draft, result_year: event.target.value })} /></label>
                  <label>Marks obtained<input type="number" min="0" step="0.01" value={draft.result_score} required onChange={(event) => setDraft({ ...draft, result_score: event.target.value })} /></label>
                  <label>Total marks<input type="number" min="1" max="2000" step="0.01" value={draft.result_total} required onChange={(event) => setDraft({ ...draft, result_total: event.target.value })} /></label>
                </fieldset>}
                {draft.kind === "review" && <div className="admin-paper-fields">
                  <label>Rating<select value={draft.rating || 5} onChange={(event) => setDraft({ ...draft, rating: Number(event.target.value) })}>{[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} stars</option>)}</select></label>
                  <label>Original review link (optional)<input type="url" value={draft.source_url || ""} onChange={(event) => setDraft({ ...draft, source_url: event.target.value })} /></label>
                </div>}
                {["faq", "review", "why_feature", "metric", "testimonial"].includes(draft.kind) && <label>Display order (lower numbers appear first)
                  <input type="number" min="0" max="999" value={draft.sort_order || 0} onChange={(event) => setDraft({ ...draft, sort_order: Number(event.target.value) })} />
                </label>}
                {draft.kind === "paper" && <div className="admin-paper-fields">
                  <label>Board<select required value={draft.board} onChange={(event) => setDraft({ ...draft, board: event.target.value })}><option value="">Choose board</option>{["SSC", "CBSE", "ICSE"].map((value) => <option key={value}>{value}</option>)}</select></label>
                  <label>Class<select required value={draft.class_level} onChange={(event) => setDraft({ ...draft, class_level: event.target.value })}><option value="">Choose class</option>{["3", "4", "5", "6", "7", "8", "9", "10", "Inter 1st", "Inter 2nd"].map((value) => <option key={value}>{value}</option>)}</select></label>
                  <label>Subject<input required value={draft.subject} onChange={(event) => setDraft({ ...draft, subject: event.target.value })} /></label>
                </div>}
                {["video", "testimonial"].includes(draft.kind) && <label>{draft.kind === "testimonial" ? "Testimonial video link (optional)" : "YouTube link (or upload MP4)"}
                  <input type="url" value={draft.image_url || ""} onChange={(event) => setDraft({ ...draft, image_url: event.target.value })} placeholder="https://www.youtube.com/watch?v=..." />
                </label>}
                {["hero", "hero_mobile", "poster", "gallery", "paper", "video", "testimonial"].includes(draft.kind) && <label>
                  {draft.kind === "paper" ? "Question paper PDF" : ["video", "testimonial"].includes(draft.kind) ? "MP4 video (optional if using a link)" : "Image"}
                  <input name="media" type="file" accept={draft.kind === "paper" ? "application/pdf" : ["video", "testimonial"].includes(draft.kind) ? "video/mp4" : "image/jpeg,image/png,image/webp"} />
                </label>}
                {draft.image_url && <a href={draft.image_url} target="_blank" rel="noopener noreferrer">View current image</a>}
                <label className="checkbox-label">
                  <input type="checkbox" checked={draft.published} onChange={(event) => setDraft({ ...draft, published: event.target.checked })} />
                  Publish on site
                </label>
                {draft.published && ["result", "review", "metric", "testimonial", "review_summary"].includes(draft.kind) && <label className="checkbox-label">
                  <input type="checkbox" name="consent" required />
                  I have permission to publish this content.
                </label>}
                <button className="button orange" disabled={busy}>{busy ? "Saving…" : "Save content"}</button>
                {draft.id && <button type="button" className="button outline" onClick={() => setDraft(emptyDraft)}>Cancel edit</button>}
              </form>
              <div className="admin-list">
                <h2>Saved content</h2>
                {items.length === 0 && <p>No content yet.</p>}
                {items.filter((item) => item.kind !== "faq").map((item) => <article key={item.id}>
                  <small>{labels[item.kind] || item.kind} · {item.published ? "Published" : "Draft"}</small>
                  <h3>{item.title}</h3>
                  {item.kind === "paper" && <small>{item.board} · {item.class_level} · {item.subject}</small>}
                  {item.kind === "result" && <small>{[item.class_level, item.board, item.exam_name, item.result_year, item.result_score != null && item.result_total != null ? `${item.result_score}/${item.result_total}` : ""].filter(Boolean).join(" · ")}</small>}
                  <p>{item.description}</p>
                  {item.image_url && <a href={item.image_url} target="_blank" rel="noopener noreferrer">View media ↗</a>}
                  <div className="actions">
                    <button type="button" className="button outline" disabled={busy} onClick={() => setDraft({ ...emptyDraft, ...item, gender: item.gender || "", board: item.board || "", class_level: item.class_level || "", subject: item.subject || "", source_url: item.source_url || "", rating: item.rating || 5 })}>Edit</button>
                    <button type="button" className="button outline" disabled={busy} onClick={() => remove(item)}>Delete</button>
                  </div>
                </article>)}
              </div>
            </div>
            )}
          </>
        )}
        <p role="status">{status}</p>
      </div>
    </section>
  );
}
