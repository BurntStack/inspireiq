import React, { lazy, Suspense, useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import {
  Header,
  Footer,
  EnquiryDialog,
  CTA,
  PageHero,
} from "./components/Shared.jsx";
import Reviews from "./components/Reviews.jsx";
import Home from "./pages/Home.jsx";
import { Classes, Results, Contact } from "./pages/ContentPages.jsx";
import Faq from "./pages/Faq.jsx";
import Materials from "./pages/Materials.jsx";
import Gallery from "./pages/Gallery.jsx";
import WhyInspire from "./pages/WhyInspire.jsx";
import { useContent } from "./useContent.js";
import { useTheme } from "./useTheme.js";
import { PageEditsEffect, usePageEdits } from "./usePageEdits.js";

const Admin = lazy(() => import("./components/Admin.jsx"));

const metadata = {
  "/": [
    " Educational Institution (Tuition Centre) in East Marredpally",
    "Personal guidance, strong fundamentals, and regular practice for Classes 3–10 and Intermediate at Inspire Educational Institutions.",
  ],
  "/why-inspire": [
    "Why Parents Choose Inspire",
    "Discover Inspire's approach to personal attention, strong fundamentals, regular practice, and small group learning.",
  ],
  "/classes": [
    "Tuition Classes",
    "Explore tuition for Classes 3–10 and Intermediate, education boards, batch timings, and fee enquiries at Inspire.",
  ],
  "/study-materials": [
    "Study Materials & Question Papers",
    "Browse Inspire practice resources and approved question papers by board, class, subject, and resource type.",
  ],
  "/results": [
    "Inspire Programme",
    "Explore the Inspire Programme's teaching methods, practice routine, schedule, and student progress.",
  ],
  "/reviews": [
    "Reviews",
    "Read approved feedback and sourced Google review excerpts from the Inspire community.",
  ],
  "/gallery": [
    "Classroom & Learning Photo Gallery",
    "Explore Inspire classroom photos, guided study sessions, and practice activities.",
  ],
  "/contact": [
    "Contact Inspire",
    "Find Inspire opposite HMWS Water Tank in East Marredpally, Secunderabad. Call, send a WhatsApp enquiry, or get directions.",
  ],
  "/faq": [
    "Frequently Asked Questions",
    "Answers to common questions about Inspire tuition classes, teaching, fees, batches, and enrolment.",
  ],
  "/admin": ["Admin panel", "Sign in to manage Inspire website content."],
};

function RouteEffects() {
  const location = useLocation();
  useEffect(() => {
    const [title, description] = metadata[location.pathname] || [
      "Page not found",
      "Find classes and tuition information for Inspire Educational Institutions.",
    ];
    document.title = `${title} | Inspire Educational Institutions`;
    document.querySelector('meta[name="description"]').content = description;
    const frame = requestAnimationFrame(() => {
      if (location.hash) {
        const target = document.getElementById(
          decodeURIComponent(location.hash.slice(1)),
        );
        if (target) {
          target.scrollIntoView({ behavior: "instant" });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: "instant" });
      document.getElementById("main-content")?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [location.pathname, location.hash]);
  return null;
}

function LegacyRedirect() {
  const { pathname, search, hash } = useLocation();
  const path = pathname
    .replace(/\.html$/, "")
    .replace(/\/$/, "")
    .toLowerCase();
  return (
    <Navigate
      replace
      to={`${path === "/index" ? "/" : path}${search}${hash}`}
    />
  );
}

export default function App() {
  const [enquiry, setEnquiry] = useState(null);
  const location = useLocation();
  const content = useContent();
  const pageEdits = usePageEdits();
  const theme = useTheme();
  const onEnquire = (initial = {}) =>
    setEnquiry(initial?.subject ? { subject: initial.subject } : {});
  const results = content.rows.filter((row) => row.kind === "result");
  const reviews = content.rows.filter((row) => row.kind === "review");
  const reviewSummary = content.rows.find((row) => row.kind === "review_summary");
  const metrics = content.rows.filter((row) => row.kind === "metric");
  const testimonials = content.rows.filter((row) => row.kind === "testimonial");
  const heroImage = content.rows.find((row) => row.kind === "hero")?.image_url;
  const heroMobileImage = content.rows.find((row) => row.kind === "hero_mobile")?.image_url;
  const latestPaper = content.rows.find((row) => row.kind === "paper");
  const faqs = content.rows.filter((row) => row.kind === "faq");
  useEffect(() => {
    if (location.pathname === "/admin" || new URLSearchParams(location.search).has("admin-preview")) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem("inspire_popup_seen") === "yes";
    } catch {
      /* Storage may be disabled. */
    }
    if (seen) return;
    const timer = setTimeout(() => {
      // Never interrupt another dialog or someone already completing the contact form.
      if (
        !document.querySelector("dialog[open]") &&
        !document.activeElement?.closest("form")
      ) {
        try { sessionStorage.setItem("inspire_popup_seen", "yes"); } catch { /* Storage may be disabled. */ }
        setEnquiry({});
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, [location.pathname, location.search]);
  return (
    <>
      <Header onEnquire={onEnquire} latestPaper={latestPaper} />
      <RouteEffects />
      <main id="main-content" tabIndex={-1}>
        <Routes>
          <Route
            path="/"
            element={
              <Home
                onEnquire={onEnquire}
                results={results}
                reviews={reviews}
                reviewSummary={reviewSummary}
                metrics={metrics}
                testimonials={testimonials}
                heroImage={heroImage}
                heroMobileImage={heroMobileImage}
                highlights={content.rows.filter((row) => row.kind === "highlight")}
                gallery={content.rows.filter((row) => row.kind === "gallery")}
                faqs={faqs}
              />
            }
          />
          <Route path="/about" element={<Navigate replace to="/why-inspire" />} />
          <Route path="/why-inspire" element={<WhyInspire onEnquire={onEnquire} content={content.rows} faqs={faqs} />} />
          <Route path="/classes" element={<Classes onEnquire={onEnquire} faqs={faqs} />} />
          <Route
            path="/study-materials"
            element={<Materials onEnquire={onEnquire} papers={content.rows.filter((row) => row.kind === "paper")} contentError={content.error} />}
          />
          <Route
            path="/results"
            element={<Results onEnquire={onEnquire} published={results} metrics={metrics} testimonials={testimonials} />}
          />
          <Route
            path="/reviews"
            element={
              <>
                <PageHero
                  className="reviews-hero"
                  title="Parent & Student Reviews"
                  label="Reviews"
                  intro="Read feedback from families and students, and find Inspire on Google."
                />
                <Reviews extraReviews={reviews} summary={reviewSummary} />
                <CTA onEnquire={onEnquire} />
              </>
            }
          />
          <Route path="/gallery" element={<Gallery extraPhotos={content.rows.filter((row) => row.kind === "gallery")} />} />
          <Route path="/contact" element={<Contact onEnquire={onEnquire} faqs={faqs} />} />
          <Route
            path="/faq"
            element={<Faq onEnquire={onEnquire} faqs={faqs} />}
          />
          <Route path="/admin" element={<Suspense fallback={<p className="wrap" role="status">Loading admin panel…</p>}><Admin content={content} pageEdits={pageEdits} theme={theme} /></Suspense>} />
          {[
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
          ].map((page) => (
            <Route
              key={page}
              path={`/${page}.html`}
              element={<LegacyRedirect />}
            />
          ))}
          <Route
            path="*"
            element={
              <>
                <PageHero
                  title="Page not found"
                  intro="Use the navigation to explore Inspire’s classes, study materials, reviews, and contact details."
                />
                <CTA onEnquire={onEnquire} />
              </>
            }
          />
        </Routes>
        <PageEditsEffect edits={pageEdits.edits} />
        {content.error && location.pathname !== "/admin" && (
          <p className="wrap content-error" role="status">
            {content.error}
          </p>
        )}
      </main>
      <Footer onEnquire={onEnquire} showContactControls={location.pathname !== "/admin"} />
      {enquiry && (
        <EnquiryDialog initial={enquiry} onClose={() => setEnquiry(null)} />
      )}
    </>
  );
}
