import reference from "../data/reference.json";

export const faqPages = [
  ["/", "Home"],
  ["/why-inspire", "Why Inspire"],
  ["/classes", "Classes"],
  ["/contact", "Contact"],
  ["/faq", "FAQ page"],
];

const homeFaqs = [
  { id: "home-1", question: "Which classes can enquire?", answer: "Classes 3–8 cover all subjects. Classes 9–10 cover Mathematics, Science and Social Studies. Intermediate streams include MPC, BiPC and CEC." },
  { id: "home-2", question: "Which boards are covered?", answer: "The programmes shown include CBSE, ICSE, SSC, Cambridge and IB. Contact Inspire for class details." },
  { id: "home-3", question: "Where are classes held?", answer: "At the home-based tuition centre in East Marredpally, opposite the HMWS Water Tank, near Shenoy Hospital." },
  { id: "home-4", question: "Can I ask for a demo?", answer: "Yes. Ask Inspire about a demo class and the available time." },
  { id: "home-5", question: "What are the fees?", answer: "Fees depend on the class, subjects and batch. Contact Inspire for current details." },
  { id: "home-6", question: "Do you offer online or home visits?", answer: "The shared brief describes students coming to the tutor's home. Other formats are not confirmed." },
];

export const defaultFaqs = {
  "/": homeFaqs,
  "/why-inspire": reference.faqs,
  "/classes": reference.faqs.filter((item) => ["faq-2", "faq-3", "faq-4", "faq-5", "faq-6"].includes(item.id)),
  "/contact": reference.faqs.filter((item) => ["faq-1", "faq-7", "faq-8", "faq-9"].includes(item.id)),
  "/faq": reference.faqs,
};

export function faqsForPage(page, rows = []) {
  const relevant = rows.filter((row) =>
    row.kind === "faq" && row.published && (row.page_path === page || (!row.page_path && page === "/faq"))
  );
  const overrides = new Map(relevant.filter((row) => row.preset_id).map((row) => [row.preset_id, row]));
  const defaults = (defaultFaqs[page] || []).map((item) => {
    const override = overrides.get(item.id);
    return override
      ? { id: item.id, question: override.title, answer: override.description }
      : item;
  });
  const added = relevant
    .filter((row) => !row.preset_id)
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
    .map((row) => ({ id: row.id, question: row.title, answer: row.description }));
  return [...defaults, ...added];
}
