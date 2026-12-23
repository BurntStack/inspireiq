import React from "react";
import { Link } from "react-router-dom";
import { useState } from "react";
import Reviews from "../components/Reviews.jsx";
import Highlights from "../components/Highlights.jsx";
import { CTA } from "../components/Shared.jsx";
import { GallerySection } from "./Gallery.jsx";
import { Boards, ResultsSection, ContactDetails } from "./ContentPages.jsx";
import { batchSchedule, weeklySubjectSchedule } from "../data/schedule.js";
import { faqsForPage } from "../lib/faqs.js";
export default function Home({ onEnquire, results, reviews, reviewSummary, metrics = [], testimonials = [], heroImage, heroMobileImage, highlights = [], gallery = [], faqs = [] }) {
  const [heroOption, setHeroOption] = useState(0);
  const heroPhotos = ["/assets/hero-reference.jpg", heroImage || "/assets/small-group-learning.jpg"];
  const activeHeroPhoto = heroPhotos[heroOption];
  const activeMobilePhoto = heroOption === 0 ? activeHeroPhoto : heroMobileImage || activeHeroPhoto;
  return (
    <>
      <section
        className="hero"
        id="home"
        style={{
          "--hero-photo": `url("${activeHeroPhoto.replaceAll('"', "%22")}")`,
          "--hero-photo-mobile": `url("${activeMobilePhoto.replaceAll('"', "%22")}")`,
        }}
      >
        <picture className="hero-framed-photo">{activeMobilePhoto !== activeHeroPhoto && <source media="(max-width: 800px)" srcSet={activeMobilePhoto} />}<img key={activeHeroPhoto} src={activeHeroPhoto} alt="Students learning together at Inspire" fetchPriority="high" /></picture>
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <div className="eyebrow hero-location-badge">
              <span className="hero-location-spark" aria-hidden="true">✦</span>
              <span> Educational Institution (Tuition Centre)</span>
              <span className="hero-location-name">EAST MARREDPALLY Sec-Bad-26</span>
            </div>
            <h1>
              {"Every great future begins with "}
              <em>{"the right guidance."}</em>
            </h1>
            <p>
              {
                "A welcoming place for students to understand concepts, ask questions with confidence and grow stronger — one lesson at a time."
              }
            </p>
            <div className="actions">
              <button className="button orange" onClick={() => onEnquire()}>
                {"Enquire about a demo"}
              </button>
              <a
                className="button ghost whatsapp-only"
                target="_blank"
                rel="noopener"
                href="https://wa.me/919912342261?text=Hello%20Inspire%2C%20I%20want%20to%20enquire%20about%20tuition"
                aria-label="Chat with Inspire on WhatsApp"
              >
                <img src="/assets/whatsapp.svg" alt="" aria-hidden="true" />
              </a>
            </div>
            <div className="stats">
              <div>
                <b>{"2013"}</b>
                <span>{"Established"}</span>
              </div>
              <div>
                <b>{"3rd–10th"}</b>
                <span>{"School classes"}</span>
              </div>
              <div>
                <b>{"Inter"}</b>
                <span>{"MPC · BiPC · CEC · MEC"}</span>
              </div>
            </div>
          </div>

        </div>
        <div className="hero-footer">
          <span>SCROLL TO EXPLORE ↓ PERSONAL LEARNING. REAL PROGRESS.</span>
          <div className="hero-photo-options" role="group" aria-label="Homepage photos">
            {heroPhotos.map((_, index) => <button key={index} type="button" aria-label={`Show classroom photo ${index + 1}`}
              aria-pressed={heroOption === index} onClick={() => setHeroOption(index)}>{index + 1}</button>)}
          </div>
        </div>
      </section>

      <div className="marquee">
        <div>
          {
            "PERSONAL ATTENTION ✦ REGULAR TESTS ✦ SUBJECT-WISE TEACHING ✦ STRONGER FOUNDATIONS ✦ EXAM PREPARATION ✦ PERSONAL ATTENTION ✦ REGULAR TESTS ✦ SUBJECT-WISE TEACHING ✦"
          }
        </div>
      </div>

      <section className="section why-home-intro">
        <div className="wrap why-home-intro-inner">
          <div>
            <div className="kicker">WHY INSPIRE</div>
            <h2>Small steps. <em>Stronger confidence.</em></h2>
            <p>Personal attention, strong fundamentals, and regular practice help students move forward at their own pace.</p>
          </div>
          <Link className="button outline" to="/why-inspire">Discover Why Inspire? →</Link>
        </div>
      </section>

      <section className="section cream" id="programs">
        <div className="wrap">
          <div className="sectiontop">
            <div>
              <div className="kicker">{"02 / CLASSES & SUBJECTS"}</div>
              <h2>
                {"The right support,"}
                <br />
                <em>{"at every stage."}</em>
              </h2>
            </div>
            <p>
              {
                "Clear academic guidance tailored to the different needs of school and Intermediate students."
              }
            </p>
          </div>
          <div className="cards">
            <article className="program dark">
              <div className="num">{"01 / SCHOOL FOUNDATION"}</div>
              <div className="symbol">{"✎"}</div>
              <h3>{"Classes 3–8"}</h3>
              <p>
                {
                  "All-subject support with textbook coverage, foundational concepts, consistent practice and doubt clarification."
                }
              </p>
              <div className="tags">
                <span>{"All subjects"}</span>
                <span>{"Core concepts"}</span>
              </div>
              <button onClick={() => onEnquire()}>{"Enquire now"}</button>
            </article>
            <article className="program">
              <div className="num">{"02 / EXAM READINESS"}</div>
              <div className="symbol">{"◎"}</div>
              <h3>{"Classes 9–10"}</h3>
              <p>
                {
                  "Mathematics, Science and Social Studies with concept explanations, chapter tests and exam preparation."
                }
              </p>
              <div className="tags">
                <span>{"Maths"}</span>
                <span>{"Science"}</span>
                <span>{"Social"}</span>
              </div>
              <button onClick={() => onEnquire()}>{"Enquire now"}</button>
            </article>
            <article className="program">
              <div className="num">{"03 / INTERMEDIATE"}</div>
              <div className="symbol">{"✧"}</div>
              <h3>{"Intermediate"}</h3>
              <p>
                {
                  "Stream-focused guidance for MPC, BiPC, CEC and MEC. Ask about current subjects and batch availability."
                }
              </p>
              <div className="tags">
                <span>{"MPC"}</span>
                <span>{"BiPC"}</span>
                <span>{"CEC"}</span>
                <span>{"MEC"}</span>
              </div>
              <button onClick={() => onEnquire()}>{"Enquire now"}</button>
            </article>
          </div>
          <Boards />
        </div>
      </section>

      <Highlights items={highlights} />

      <section className="statement">
        <div className="wrap">
          <span>{"“"}</span>
          <h2>
            {"When a student feels understood, "}
            <em>{"learning feels possible."}</em>
          </h2>
          <button className="button orange" onClick={() => onEnquire()}>
            {"Start with an enquiry"}
          </button>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="sectiontop">
            <div>
              <div className="kicker">{"04 / OUR APPROACH"}</div>
              <h2>
                {"Small steps."}
                <br />
                <em>{"Stronger outcomes."}</em>
              </h2>
            </div>
            <p>
              {
                "A consistent rhythm that makes learning clearer and more manageable."
              }
            </p>
          </div>
          <div className="steps">
            <article className="">
              <b>{"01"}</b>
              <h3>{"Understand"}</h3>
              <p>{"Discuss the student's learning needs."}</p>
            </article>
            <article className="">
              <b>{"02"}</b>
              <h3>{"Explain"}</h3>
              <p>{"Build concepts with syllabus-based teaching."}</p>
            </article>
            <article className="">
              <b>{"03"}</b>
              <h3>{"Practice"}</h3>
              <p>{"Reinforce learning with exercises and revision."}</p>
            </article>
            <article className="">
              <b>{"04"}</b>
              <h3>{"Review"}</h3>
              <p>{"Use tests to guide the next steps."}</p>
            </article>
          </div>
        </div>
      </section>

      <GallerySection preview extraPhotos={gallery} />

      <section className="section" id="timings">
        <div className="wrap split timings">
          <div className="">
            <div className="kicker">{"06 / BATCH TIMINGS"}</div>
            <h2>
              {"Learning that fits"}
              <br />
              <em>{"your evening."}</em>
            </h2>
            <p>
              {
                "Weekday evening batches and a Saturday language session support Classes 3–10 and Intermediate."
              }
            </p>
            <button className="button orange" onClick={() => onEnquire()}>
              {"Ask about batches"}
            </button>
          </div>
          <div className="schedule">
            <div className="schedulehead">
              {"EVENING BATCHES "}
              <span>{"◷"}</span>
            </div>
            {batchSchedule.map((item) => <div key={item.batch}>
              <span>{item.batch} · {item.days}</span>
              <b>{item.time}</b>
            </div>)}
            <small>{weeklySubjectSchedule.map((item) => `${item.days}: ${item.subjects}`).join(" · ")}. Up to 30 students per batch.</small>
          </div>
        </div>
      </section>

      <section className="section cream" id="faq">
        <div className="wrap split faq">
          <div className="">
            <div className="kicker">{"07 / FREQUENTLY ASKED"}</div>
            <h2>
              {"Questions?"}
              <br />
              <em>{"We've got answers."}</em>
            </h2>
            <p>{"Everything you need before getting in touch."}</p>
          </div>
          <div className="">
            {faqsForPage("/", faqs).map((item) => <details key={item.id}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>)}
          </div>
        </div>
      </section>

      <section className="section cream" id="study-materials">
        <div className="wrap">
          <div className="sectiontop">
            <div>
              <div className="kicker">{"08 / STUDY MATERIALS"}</div>
              <h2>
                {"Learn beyond"}
                <br />
                <em>{"the classroom."}</em>
              </h2>
            </div>
            <p>
              {
                "Ask for question papers and practice resources matched to your child's board, class and subject."
              }
            </p>
          </div>
          <div className="subject-flash-grid">
            {["Maths", "Science", "Social", "English", "Hindi", "Telugu", "MPC", "BiPC", "CEC", "MEC"].map((subject) => (
              <Link key={subject} to={`/study-materials?subject=${encodeURIComponent(subject)}`}>
                <span aria-hidden="true">✦</span><strong>{subject}</strong><small>Explore papers →</small>
              </Link>
            ))}
          </div>
          <div className="home-study-quick">
            <strong>Quick access by board</strong>
            <div>{["CBSE", "SSC", "ICSE", "Cambridge", "Intermediate"].map((board) => <Link key={board} to={`/study-materials?board=${encodeURIComponent(board)}`}>{board}</Link>)}</div>
          </div>
          <div className="centerbtn">
            <Link className="button outline" to="/study-materials">
              {"Explore study materials"}
            </Link>
          </div>
        </div>
      </section>
      <ResultsSection preview published={results} metrics={metrics} testimonials={testimonials} />
      <Reviews preview extraReviews={reviews} summary={reviewSummary} />

      <CTA onEnquire={onEnquire} />
      <section className="section contact">
        <div className="wrap">
          <ContactDetails />
        </div>
      </section>
    </>
  );
}



