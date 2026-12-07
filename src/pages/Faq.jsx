import React, { useEffect } from "react";
import { CTA, FAQ, PageHero } from "../components/Shared.jsx";
import reference from "../data/reference.json";

export default function Faq({ onEnquire, faqs = [] }) {
  useEffect(() => {
    const questions = [...faqs.map((row) => ({ question: row.title, answer: row.description })), ...reference.faqs];
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: questions.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    });
    document.head.appendChild(script);
    return () => script.remove();
  }, [faqs]);
  return (
    <>
      <PageHero
        title="Frequently Asked Questions"
        label="FAQ"
        intro="Find answers about classes, teaching, fees, batches, and getting started at Inspire."
      />
      <FAQ extraFaqs={faqs} />
      <CTA onEnquire={onEnquire} />
    </>
  );
}
