import React from "react";
import { Link } from "react-router-dom";
import reference from "../data/reference.json";
import StudentAvatar from "../components/StudentAvatar.jsx";
import ProgrammeStory from "./ProgrammeStory.jsx";
import { batchSchedule, weeklySubjectSchedule } from "../data/schedule.js";
import {
  CTA,
  EnquiryForm,
  ExternalLink,
  FAQ,
  PageHero,
  SectionHeading,
  directions,
  whatsapp,
} from "../components/Shared.jsx";

export function Boards() {
  return (
    <div className="boards board-strip">
      <h3>Boards & programmes</h3>
      <div className="board-tiles">
        {[
          ["cbse.png", "CBSE", "Central Board"],
          ["telangana-inter.png", "SSC", "State board"],
          ["icse.png", "ICSE", "CISCE"],
          ["cambridge.svg", "Cambridge", "International"],
          ["telangana-inter.png", "Intermediate", "Intermediate Education"],
        ].map(([src, title, subtitle]) => (
          <div className="board-tile" key={title}>
            <div className="board-mark">
              <img
                src={`/assets/boards/${src}`}
                alt={`${title} emblem`}
                loading="lazy"
                width="120"
                height="90"
              />
            </div>
            <strong>{title}</strong>
            <span>{subtitle}</span>
          </div>
        ))}
      </div>
      <p className="board-note">
        Find your board and ask about the classes offered. <a href="/assets/boards/SOURCES.txt">Logo credits</a>
      </p>
    </div>
  );
}

export function Classes({ onEnquire, faqs = [] }) {
  const offerings = [
    { id: "primary-tuition", title: "All-Subject Tuition", subtitle: "Classes 3–8", description: "Support across all school subjects, with textbook coverage, concept clarification, homework help and regular practice." },
    { id: "middle-high-tuition", title: "High School Tuition", subtitle: "Classes 9–10", description: "Mathematics, Science and Social Studies, with chapter tests, doubt clearing and exam preparation." },
    {
      id: "intermediate",
      title: "Intermediate Tuition",
      subtitle: "MPC · BiPC · CEC · MEC",
      description: "Stream-focused guidance and practice for Intermediate students.",
    },
  ];
  return (
    <>
      <PageHero
        label="Classes"
        className="classes-hero"
        title="Tuition Classes"
        intro="Support for Classes 3–10 and Intermediate, with clear batch timings and board information."
      />
      <section className="section cream">
        <div className="wrap">
          <SectionHeading
            kicker="OUR CLASSES"
            title={
              <>
                Learning support
                <br />
                <em>for every stage.</em>
              </>
            }
          >
            Small batches of up to 30 students, with attention to each learner.
          </SectionHeading>
          <div className="offering-grid class-offering-grid">
            {offerings.map((item) => (
              <article className="offering-card" id={item.id} key={item.id}>
                <div className="offering-icon" aria-hidden="true">▤</div>
                <div className="kicker">CLASS-WISE GUIDANCE</div>
                <h3>{item.title}</h3>
                {item.subtitle && <strong>{item.subtitle}</strong>}
                <p>{item.description}</p>
                <button
                  className="textbtn"
                  onClick={() => onEnquire({ subject: "All Subjects" })}
                >
                  Enquire about {item.title.toLowerCase()}
                </button>
              </article>
            ))}
          </div>
          <Boards />
        </div>
      </section>
      <section className="section" id="schedule">
        <div className="wrap">
          <SectionHeading
            kicker="BATCH TIMINGS & FEES"
            title={
              <>
                Find a time
                <br />
                <em>that fits.</em>
              </>
            }
          >
            Weekday and Saturday sessions for small batches of up to 30 students.
          </SectionHeading>
          <div className="schedule-tables">
            <div className="table-scroll">
              <table>
                <caption>Batch timings</caption>
                <thead><tr><th scope="col">Batch</th><th scope="col">Days</th><th scope="col">Time</th></tr></thead>
                <tbody>{batchSchedule.map((item) => <tr key={item.batch}>
                  <th scope="row">{item.batch}</th><td>{item.days}</td><td>{item.time}</td>
                </tr>)}</tbody>
              </table>
            </div>
            <div className="table-scroll">
              <table>
                <caption>Weekly subjects</caption>
                <thead><tr><th scope="col">Day</th><th scope="col">Subjects</th></tr></thead>
                <tbody>{weeklySubjectSchedule.map((item) => <tr key={item.days}>
                  <th scope="row">{item.days}</th><td>{item.subjects}</td>
                </tr>)}</tbody>
              </table>
            </div>
          </div>
          <div className="schedule-notes">
            <article className="detail-card">
              <h3>Find your batch</h3>
              <p>Choose a batch time and weekly subject plan in the enquiry form. The centre will confirm availability for your class.</p>
              <button className="button orange" onClick={() => onEnquire()}>Book / enquire</button>
            </article>
            <article className="detail-card">
              <h3>Tuition fees</h3>
              <p>
                Fees depend on the class, subjects chosen, and batch format.
                Discuss your requirements with the centre for the current fee
                details.
              </p>
              <button className="button orange" onClick={() => onEnquire()}>
                Ask about fees & batches
              </button>
            </article>
          </div>
        </div>
      </section>
      <FAQ page="/classes" extraFaqs={faqs} />
      <CTA onEnquire={onEnquire} />
    </>
  );
}

export function ResultsSection({ preview = false, published = [], metrics = [], testimonials = [] }) {
  const orderedMetrics = [...metrics].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  const orderedTestimonials = [...testimonials].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  return (
    <section className="section" id="results">
      <div className="wrap">
        <SectionHeading kicker="STUDENT ACHIEVEMENTS" title={<>Progress worth <em>celebrating.</em></>}>
          Supporting students since 2013. Individual achievements and verified totals are shared with permission.
        </SectionHeading>
        <div className="achievement-numbers">
          <article><strong>2013</strong><span>Inspiring learners since</span></article>
          {orderedMetrics.map((item) => <article key={item.id}>
            <strong>{Number(item.result_score).toLocaleString("en-IN")}</strong>
            <span>{item.title}</span><small>{item.description}</small>
          </article>)}
        </div>
        {published.length ? <div className="result-grid">
          {published.map((item) => <article className="result-card student-result" key={item.id}>
            <div className="student-result-head">
              <StudentAvatar gender={item.gender} />
              <div><span className="student-result-label">Student achievement</span><h3>{item.title}</h3>
                {[item.class_level, item.board].filter(Boolean).length > 0 && <p className="student-result-meta">{[item.class_level, item.board].filter(Boolean).join(" · ")}</p>}
              </div>
            </div>
            {item.exam_name && <p className="student-result-exam">{item.exam_name}{item.result_year ? ` · ${item.result_year}` : ""}</p>}
            {item.subject && <p className="student-result-subject">{item.subject}</p>}
            {item.result_score != null && item.result_total > 0 && <div className="student-result-score">
              <span>Marks obtained</span><strong>{Number(item.result_score).toLocaleString("en-IN")} <small>/ {Number(item.result_total).toLocaleString("en-IN")}</small></strong>
              <span>{(Number(item.result_score) / Number(item.result_total) * 100).toFixed(1)}%</span>
            </div>}
            {item.description && <p className="student-result-note">{item.description}</p>}
          </article>)}
        </div> : <div className="empty-state"><h3>Student achievements are coming soon</h3><p>Inspire will share approved results here.</p></div>}
        {orderedTestimonials.length > 0 && <div className="student-testimonials">
          <h3>Student experiences</h3>
          <div className="result-grid">{orderedTestimonials.map((item) => <article className="result-card" key={item.id}>
            <blockquote>“{item.description}”</blockquote><strong>{item.title}</strong>
            {item.image_url && (item.image_url.toLowerCase().split("?")[0].endsWith(".mp4")
              ? <video controls preload="none" src={item.image_url} aria-label={`${item.title} testimonial video`} />
              : <a href={item.image_url} target="_blank" rel="noopener noreferrer">Watch testimonial video</a>)}
          </article>)}</div>
        </div>}
        {preview && <div className="centerbtn"><Link className="button outline" to="/results">Explore Inspire Programme</Link></div>}
      </div>
    </section>
  );
}

export function Results({ onEnquire, published, metrics = [], testimonials = [] }) {
  return <>
    <PageHero id="programme-hero" className="programme-hero" label="Inspire Programme" title="Inspire Programme" intro="The teaching approach, weekly rhythm and progress behind every learning journey." />
    <ProgrammeStory />
    <ResultsSection published={published} metrics={metrics} testimonials={testimonials} />
    <CTA onEnquire={onEnquire} />
  </>;
}
export function ContactDetails() {
  return (
    <div className="contactgrid">
      <div>
        <div className="kicker">VISIT US</div>
        <h3>East Marredpally, Secunderabad</h3>
        <p>
          31/B, Krupa Building, opposite HMWS Water Tank, behind Shenoy
          Hospital, East Marredpally, Secunderabad – 500026, Telangana.
        </p>
        <ExternalLink href={directions}>
          Get directions on Google Maps
        </ExternalLink>
      </div>
      <div>
        <div className="kicker">CALL OR WHATSAPP</div>
        <h3>
          <a href="tel:+919912342261">+91 99123 42261</a>
        </h3>
        <h3>
          <a href="tel:+919912342265">+91 99123 42265</a>
        </h3>
        <p>Ask about subjects, batches, fees, and a demo.</p>
        <ExternalLink href={whatsapp}>Chat on WhatsApp</ExternalLink>
      </div>
      <iframe
        title="Inspire Educational Institutions on Google Maps"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        src={reference.location.embedUrl}
      />
    </div>
  );
}

export function Contact({ onEnquire, faqs = [] }) {
  return (
    <>
      <PageHero
        className="contact-hero"
        title="Contact Inspire"
        intro="Enquire about a demo or find directions to our tuition centre in East Marredpally, Secunderabad."
      />
      <section className="section">
        <div className="wrap contact-page-grid">
          <div>
            <div className="kicker">LET’S TALK ABOUT LEARNING</div>
            <h2>
              Your next chapter
              <br />
              <em>starts here.</em>
            </h2>
            <p>
              Tell us your child’s class, board, and subjects. We can discuss
              the right learning support, batch availability, and fees.
            </p>
            <div className="detail-card">
              <h3>What happens next?</h3>
              <ul className="check-list">
                <li>Share a few details in the enquiry form.</li>
                <li>We save your enquiry for the team to review.</li>
                <li>You can also continue the conversation on WhatsApp.</li>
                <li>
                  Speak with Inspire to confirm subjects, timings, and a demo.
                </li>
              </ul>
              <a href="tel:+919912342261" className="textbtn">
                Prefer a call? +91 99123 42261
              </a>
            </div>
          </div>
          <div className="contact-form-card" id="contact-enquiry">
            <h2>Enquire about tuition</h2>
            <p>No account needed. We’re here to help.</p>
            <EnquiryForm />
          </div>
        </div>
        <div className="wrap">
          <ContactDetails />
        </div>
      </section>
      <FAQ page="/contact" extraFaqs={faqs} />
    </>
  );
}


