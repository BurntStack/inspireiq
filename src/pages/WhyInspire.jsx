import React from "react";
import { Link } from "react-router-dom";
import reference from "../data/reference.json";
import { CTA, FAQ, PageHero, SectionHeading } from "../components/Shared.jsx";

const requestedTeachingFeatures = [
  { title: "Specialized Maths & Science", description: "Regular Mathematics and Science lessons with subject-focused teaching and expert guidance." },
  { title: "Individual Attention", description: "Teachers notice each student's strengths and gaps, then explain topics at a pace they can follow." },
  { title: "Doubt-Clearing Sessions", description: "Dedicated time to raise questions and revisit steps that were unclear in class." },
  { title: "Concept Clarification", description: "Focused classes explain the reasoning behind answers before moving to exam practice." },
];

export default function WhyInspire({ onEnquire, content = [], faqs = [] }) {
  const uploadedPosters = content.filter((item) => item.kind === "poster" && item.image_url);
  const posters = [
    ...uploadedPosters,
    ...Array.from({ length: 9 }, (_, index) => ({
        id: `poster-${index}`,
        title: `Inspire brochure ${index + 1}`,
        image_url: `/assets/posters/poster-${String(index + 1).padStart(2, "0")}.jpg`,
      })),
  ];
  const uploadedVideos = content.filter((item) => item.kind === "video" && item.image_url);
  const teachingFeatures = [...reference.whyChoose, ...requestedTeachingFeatures,
    ...content.filter((item) => item.kind === "why_feature" && item.published)
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
      .map((item) => ({ title: item.title, description: item.description }))];
  const videos = [...uploadedVideos, ...Array.from({ length: 9 }, (_, index) => ({
    id: `video-${index}`,
    title: `Inspire promotional video ${index + 1}`,
    image_url: `/assets/videos/clip-${String(index + 1).padStart(2, "0")}.mp4`,
  }))];
  return (
    <>
      <PageHero
        label="Why Parents Choose Inspire"
        title="Why Parents Choose Inspire"
        className="why-page-hero"
        intro="A welcoming place to ask questions, understand concepts, and build confidence through steady practice."
      />
      <section className="section cream" id="why-us">
        <div className="wrap">
          <SectionHeading kicker="WHY INSPIRE" title={<>Inspire is a better way<br /><em>to learn.</em></>}>
            A calm learning environment, clear explanations, and consistent practice support every stage of the learning journey.
          </SectionHeading>
          <div className="features">
            {teachingFeatures.map((item, index) => <article key={item.title} id={[
              "personal-attention", "learning-environment", "subject-wise-teaching", "chapter-tests", "practice", "exam-preparation",
            ][index]}>
              <i aria-hidden="true">{["◉", "◇", "✦", "▤", "◎", "⌖"][index % 6]}</i>
              <h3>{item.title}</h3><p>{item.description}</p>
            </article>)}
          </div>
        </div>
      </section>
      <section className="section why-intro">
        <div className="wrap split">
          <div>
            <div className="kicker">LEARN TO LEAD · SINCE 2013</div>
            <h2>Guidance that meets students <em>where they are.</em></h2>
            <p>At Inspire Educational Institutions in East Marredpally, learning starts with listening. We support school and Intermediate students with clear teaching, patient doubt clearing, and a consistent routine.</p>
            <div className="actions">
              <button className="button orange" onClick={onEnquire}>Ask about a demo</button>
              <a className="button outline" href="tel:+919912342261">Call Inspire</a>
            </div>
          </div>
          <figure className="why-photo">
            <img src="/assets/classroom-mentor.jpg" alt="A teacher guiding students in the classroom" loading="lazy" />
            <figcaption>Focused learning in a familiar setting.</figcaption>
          </figure>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="split">
            <figure className="about-photo">
              <img src="/assets/outdoor-study.jpg" alt="Students learning together outdoors" loading="lazy" />
              <figcaption>Study session at Inspire Educational Institutions</figcaption>
            </figure>
            <div>
              <div className="kicker">ABOUT THE TEACHER</div>
              <h2>Personal attention.<br /><em>Steady progress.</em></h2>
              <p>{reference.teacher.philosophy}</p>
              <p>Speak with Inspire about your child's learning needs and the right class or batch.</p>
              <ul className="check-list">
                {reference.teacher.approachPoints.map((point) => <li key={point}>{point}</li>)}
              </ul>
              <button className="button orange" onClick={onEnquire}>Meet us at a demo</button>
            </div>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <SectionHeading kicker="OUR APPROACH" title={<>Small steps.<br /><em>Stronger understanding.</em></>} />
          <div className="steps">
            {[
              ["Understand", "Start with the student's class, board, current lessons, and areas of difficulty."],
              ["Explain", "Build the fundamentals through patient, step-by-step teaching."],
              ["Practice", "Apply concepts through textbook exercises, homework, and revision."],
              ["Review", "Use chapter tests and parent conversations to guide the next steps."],
            ].map(([title, description], index) => <article key={title}>
              <b>{String(index + 1).padStart(2, "0")}</b><h3>{title}</h3><p>{description}</p>
            </article>)}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <SectionHeading kicker="PROGRAMMES" title={<>A path for <em>every stage.</em></>}>Classes 3–10 and Intermediate, with small batches and room for questions.</SectionHeading>
          <div className="why-programmes">
            <Link to="/classes#primary-tuition">All subjects <strong>Classes 3–8</strong><span>Explore classes →</span></Link>
            <Link to="/classes#middle-high-tuition">Maths · Science · Social <strong>Classes 9–10</strong><span>Explore classes →</span></Link>
            <Link to="/classes#intermediate">Intermediate <strong>MPC · BiPC · CEC · MEC</strong><span>Explore classes →</span></Link>
          </div>
        </div>
      </section>
      <section className="section cream" id="inspire-posters">
        <div className="wrap">
          <SectionHeading kicker="FROM INSPIRE" title={<>Our brochures <em>& updates.</em></>}>Browse the promotional material shared by Inspire.</SectionHeading>
          <div className="why-posters">
            {posters.map((poster) => (
              <a key={poster.id} href={poster.image_url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${poster.title}`}>
                <img src={poster.image_url} alt={poster.title} loading="lazy" />
                <strong>{poster.title}</strong>
              </a>
            ))}
          </div>
          <div className="why-print-links">
            <strong>Original print artwork</strong>
            {[
              ["inspire-pamphlet.pdf", "Pamphlet"],
              ["inspire-pamphlet-compact.pdf", "Compact pamphlet"],
              ["inspire-pamphlet-3.pdf", "Pamphlet 3"],
              ["inspire-flute-board.pdf", "Flute board"],
              ["inspire-anniversary-13-16.pdf", "Anniversary 13–16"],
              ["inspire-anniversary.pdf", "Anniversary"],
              ["inspire-sticker-1.pdf", "Sticker 1"],
              ["inspire-sticker-2.pdf", "Sticker 2"],
              ["inspire-flex-4x3.pdf", "Flex artwork"],
              ["inspire-quarter-pamphlet.pdf", "Quarter pamphlet"],
              ["inspire-pamphlet-1.pdf", "Pamphlet 1"],
            ].map(([file, label]) => <a key={file} href={`/assets/posters/${file}`} target="_blank" rel="noopener noreferrer">{label} PDF ↗</a>)}
          </div>
          {videos.length > 0 && <>
            <h3 className="why-video-heading">Promotional videos</h3>
            <div className="why-videos">
              {videos.map((video) => video.image_url.includes("youtube.com") || video.image_url.includes("youtu.be") ?
                <a className="why-video-link" key={video.id} href={video.image_url} target="_blank" rel="noopener noreferrer">▶ {video.title}</a> :
                <video key={video.id} controls preload="none" playsInline src={video.image_url} aria-label={video.title} />)}
            </div>
          </>}
        </div>
      </section>
      <FAQ page="/why-inspire" extraFaqs={faqs} />
      <CTA onEnquire={onEnquire} />
    </>
  );
}
