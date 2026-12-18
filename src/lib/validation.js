import { batchSchedule, weeklySubjectSchedule } from "../data/schedule.js";

export const studentClasses = [
  ...Array.from({ length: 8 }, (_, index) => `Class ${index + 3}`),
  "Inter 1st year",
  "Inter 2nd year",
  "MEC",
  "Other",
];

export const subjects = [
  "All Subjects", "Mathematics", "Science", "English", "Physics",
  "Chemistry", "Biology", "Social Studies", "Telugu", "Hindi",
  "MPC", "BiPC", "CEC", "MEC", "Other",
];

export const preferredTimes = [...batchSchedule.map((batch) => batch.option), "Call to discuss"];
export const weeklySubjectOptions = weeklySubjectSchedule.map((plan) => plan.option);

export function normalizeIndianMobile(value) {
  const raw = String(value ?? "").trim();
  if (!/^[+\d\s().-]+$/.test(raw)) return null;
  const compact = raw.replace(/[\s().-]/g, "");
  if (/^[6-9]\d{9}$/.test(compact)) return `+91${compact}`;
  if (/^0[6-9]\d{9}$/.test(compact)) return `+91${compact.slice(1)}`;
  if (/^91[6-9]\d{9}$/.test(compact)) return `+${compact}`;
  return /^\+91[6-9]\d{9}$/.test(compact) ? compact : null;
}

export function formatIndianMobile(value) {
  const mobile = normalizeIndianMobile(value);
  return mobile ? `+91 ${mobile.slice(3, 8)} ${mobile.slice(8)}` : value;
}

export function validateEnquiry(data) {
  const errors = {};
  const parentName = String(data.parentName ?? "").trim().replace(/\s+/g, " ");
  const phone = normalizeIndianMobile(data.phone);
  if (!parentName) errors.parentName = "Enter your name.";
  else if (parentName.length < 2 || parentName.length > 80 || !/^[\p{L}][\p{L}\s.'-]*$/u.test(parentName))
    errors.parentName = "Use 2–80 letters for your name; spaces, apostrophes and hyphens are allowed.";
  if (!phone) errors.phone = "Enter a valid Indian mobile number, for example +91 98765 43210.";
  if (!studentClasses.includes(data.studentClass)) errors.studentClass = "Choose your student's class.";
  if (![...subjects, ...weeklySubjectOptions].includes(data.subject)) errors.subject = "Choose a subject or weekly plan.";
  if (!preferredTimes.includes(data.preferredTime)) errors.preferredTime = "Choose a preferred time.";
  return { errors, values: { parentName, phone, studentClass: data.studentClass, subject: data.subject, preferredTime: data.preferredTime } };
}

const contentKinds = ["hero", "hero_mobile", "result", "review", "faq", "highlight", "paper", "poster", "video", "gallery", "why_feature", "metric", "testimonial", "review_summary"];
const imageKinds = ["hero", "hero_mobile", "poster", "gallery"];
const requiredDescriptions = ["review", "faq", "highlight", "why_feature", "metric", "testimonial", "review_summary"];

function validHttpsUrl(value) {
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}

export function validateContentDraft(draft, file) {
  if (!contentKinds.includes(draft.kind)) return "Choose a valid content type.";
  if (!["hero", "hero_mobile"].includes(draft.kind)) {
    const title = String(draft.title || "").trim();
    if (title.length < 2 || title.length > 100) return "Enter a title between 2 and 100 characters.";
  }
  if (requiredDescriptions.includes(draft.kind)) {
    const description = String(draft.description || "").trim();
    if (description.length < 2 || description.length > 3000) return "Enter a description or answer between 2 and 3,000 characters.";
  }
  if (draft.kind === "highlight" && !["Personal Attention", "Strong Fundamentals", "Regular Practice"].includes(draft.title))
    return "Choose one of the three homepage highlights.";
  if (draft.kind === "result") {
    if (!["male", "female"].includes(draft.gender)) return "Choose a student avatar style.";
    if (String(draft.class_level || "").trim().length < 2) return "Enter the student's class.";
    if (String(draft.board || "").trim().length < 2) return "Enter the student's board or programme.";
    if (String(draft.exam_name || "").trim().length < 2) return "Enter the exam or result name.";
    const year = Number(draft.result_year);
    if (!Number.isInteger(year) || year < 2000 || year > 2100) return "Enter a valid exam year.";
    const score = Number(draft.result_score);
    const total = Number(draft.result_total);
    if (draft.result_score === "" || draft.result_score == null || !Number.isFinite(score) || score < 0) return "Enter the student's marks obtained.";
    if (draft.result_total === "" || draft.result_total == null || !Number.isFinite(total) || total <= 0 || total > 2000) return "Enter valid total marks (1 to 2,000).";
    if (score > total) return "Marks obtained cannot exceed total marks.";
  }
  if (draft.kind === "paper") {
    if (!["SSC", "CBSE", "ICSE"].includes(draft.board)) return "Choose a board for the question paper.";
    if (!["3", "4", "5", "6", "7", "8", "9", "10", "Inter 1st", "Inter 2nd"].includes(draft.class_level)) return "Choose a class for the question paper.";
    if (String(draft.subject || "").trim().length < 2) return "Enter the paper subject.";
  }
  if (["faq", "review", "why_feature", "metric", "testimonial"].includes(draft.kind) && (!Number.isInteger(Number(draft.sort_order)) || Number(draft.sort_order) < 0 || Number(draft.sort_order) > 999))
    return "Display order must be a number from 0 to 999.";
  if (draft.kind === "metric") {
    if (draft.result_score === "" || draft.result_score == null || !Number.isInteger(Number(draft.result_score)) || Number(draft.result_score) < 0 || Number(draft.result_score) > 99999)
      return "Enter a verified whole-number student total.";
    if (String(draft.description || "").trim().length < 4) return "Enter the period or basis for this total.";
  }
  if (draft.kind === "review_summary") {
    if (draft.result_score === "" || draft.result_score == null || !Number.isFinite(Number(draft.result_score)) || Number(draft.result_score) < 0 || Number(draft.result_score) > 5) return "Enter the Google rating from 0 to 5.";
    if (draft.result_total === "" || draft.result_total == null || !Number.isInteger(Number(draft.result_total)) || Number(draft.result_total) < 0 || Number(draft.result_total) > 99999) return "Enter the Google review count (up to 99,999).";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.description || "") || Number.isNaN(Date.parse(draft.description))) return "Enter the date the Google rating was checked.";
  }
  if (draft.kind === "review" && draft.source_url && !validHttpsUrl(draft.source_url)) return "Enter a valid HTTPS review link.";
  if (draft.kind === "review_summary" && draft.source_url && !validHttpsUrl(draft.source_url)) return "Enter a valid HTTPS Google link.";
  if (draft.kind === "video" && draft.image_url && !validHttpsUrl(draft.image_url)) return "Enter a valid HTTPS video link.";
  if (draft.kind === "testimonial" && draft.image_url && !validHttpsUrl(draft.image_url)) return "Enter a valid HTTPS testimonial video link.";
  if (file?.size) {
    if (file.size > 52428800) return "The file must be smaller than 50 MB.";
    const expected = draft.kind === "paper" ? ["application/pdf"] : ["video", "testimonial"].includes(draft.kind) ? ["video/mp4"] : ["image/jpeg", "image/png", "image/webp"];
    if (!expected.includes(file.type)) return draft.kind === "paper" ? "Choose a PDF question paper." : draft.kind === "video" ? "Choose an MP4 video." : "Choose a JPEG, PNG or WebP image.";
  }
  if ((imageKinds.includes(draft.kind) || draft.kind === "paper") && !file?.size && !draft.image_url) return "Choose a file before saving.";
  if (draft.kind === "video" && !file?.size && !draft.image_url) return "Upload an MP4 video or enter a video link.";
  return "";
}
