import React from "react";
import { Link } from "react-router-dom";
import Reviews from "../components/Reviews.jsx";
import Highlights from "../components/Highlights.jsx";
import { CTA } from "../components/Shared.jsx";
import { GallerySection } from "./Gallery.jsx";
import { ResultsSection, ContactDetails } from "./ContentPages.jsx";
import { batchSchedule, weeklySubjectSchedule } from "../data/schedule.js";
export default function Home({ onEnquire, results, reviews, heroImage, heroMobileImage, highlights = [], gallery = [] }) {
  return (
    <>
      <section
        className="hero"
        id="home"
        style={{
          ...(heroImage ? { "--hero-photo": `url("${heroImage.replaceAll('"', "%22")}")` } : {}),
          ...(heroMobileImage ? { "--hero-photo-mobile": `url("${heroMobileImage.replaceAll('"', "%22")}")` } : {}),
        }}
      >
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">
              {"✦ HOME-BASED TUITION · EAST MARREDPALLY"}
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
                <span>{"MPC · BiPC · MEC · CEC"}</span>
              </div>
            </div>
          </div>
          <div className="hero-art hero-reference">
            <img
              src="/assets/hero-reference.jpg"
              alt="Students learning together at Inspire"
              fetchPriority="high"
            />
            <div className="hero-caption">{"Personal guidance since 2013"}</div>
            <div className="art-card">
              <div className="art-top">
                {"THE INSPIRE WAY "}
                <span>{"LEARN TO LEAD ✦"}</span>
              </div>
              <div className="rings">
                <div className="ring one"></div>
                <div className="ring two"></div>
                <div className="star">
                  <img
                    src="/assets/classroom-mentor.jpg"
                    alt="Inspire mentor guiding students through their studies"
                  />
                </div>
                <span className="pill p1">{"Learn"}</span>
                <span className="pill p2">{"Practice"}</span>
                <span className="pill p3">{"Grow"}</span>
              </div>
              <div className="art-foot">
                {"CONCEPTS FIRST "}
                <b>{"Confidence follows."}</b>
              </div>
            </div>
            <div className="since">
              {"SINCE"}
              <br />
              <b>{"2013"}</b>
            </div>
            <div className="note">
              {"✦ Small batches"}
              <br />
              <b>{"Personal attention"}</b>
            </div>
          </div>
        </div>
        <div className="hero-footer">
          {"SCROLL TO EXPLORE "}
          <span>{"↓"}</span>
          {" PERSONAL LEARNING. REAL PROGRESS."}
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
                  "Special focus on Maths and Science, chapter-wise tests, revision and examination-pattern preparation."
                }
              </p>
              <div className="tags">
                <span>{"Maths"}</span>
                <span>{"Science"}</span>
                <span>{"Revision"}</span>
              </div>
              <button onClick={() => onEnquire()}>{"Enquire now"}</button>
            </article>
            <article className="program">
              <div className="num">{"03 / INTERMEDIATE"}</div>
              <div className="symbol">{"✧"}</div>
              <h3>{"Intermediate"}</h3>
              <p>
                {
                  "Academic support for Intermediate streams. Contact us to confirm current subject and batch availability."
                }
              </p>
              <div className="tags">
                <span>{"MPC"}</span>
                <span>{"BiPC"}</span>
                <span>{"MEC"}</span>
                <span>{"CEC"}</span>
              </div>
              <button onClick={() => onEnquire()}>{"Enquire now"}</button>
            </article>
          </div>
          <div className="boards board-strip" aria-label="Education boards">
            <h3>{"Boards & programmes"}</h3>
            <div className="board-tiles">
              <div className="board-tile">
                <div className="board-mark">
                  <img
                    src="/assets/boards/cbse.png"
                    alt="Central Board of Secondary Education emblem"
                    width="120"
                    height="90"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <strong>{"CBSE"}</strong>
                <span>{"Central Board"}</span>
              </div>
              <div className="board-tile">
                <div className="board-mark">
                  <img
                    src="/assets/boards/icse.png"
                    alt="Council for the Indian School Certificate Examinations emblem"
                    width="120"
                    height="90"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <strong>{"ICSE"}</strong>
                <span>{"CISCE"}</span>
              </div>
              <div className="board-tile">
                <div className="board-mark">
                  <img
                    src="/assets/boards/telangana-inter.png"
                    alt="Telangana Board of Intermediate Education emblem"
                    width="120"
                    height="90"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <strong>{"Telangana SSC"}</strong>
                <span>{"State board"}</span>
              </div>
              <div className="board-tile">
                <div className="board-mark">
                  <img
                    src="/assets/boards/cambridge.svg"
                    alt="University of Cambridge crest"
                    width="120"
                    height="90"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <strong>{"Cambridge"}</strong>
                <span>{"International"}</span>
              </div>
              <div className="board-tile">
                <div className="board-mark">
                  <img
                    src="/assets/boards/ib.svg"
                    alt="International Baccalaureate logo"
                    width="120"
                    height="90"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <strong>{"IB"}</strong>
                <span>{"International Baccalaureate"}</span>
              </div>
            </div>
            <p className="board-note">
              {"Explore board options and ask about the right class. "}
              <a href="/assets/boards/SOURCES.txt">{"Logo credits"}</a>
            </p>
          </div>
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
            <details>
              <summary>{"Which classes can enquire?"}</summary>
              <p>
                {
                  "Classes 3–10 and Intermediate (MPC, BiPC, MEC, CEC) are covered. Contact Inspire to discuss the right subject plan."
                }
              </p>
            </details>
            <details>
              <summary>{"Which boards are covered?"}</summary>
              <p>
                {
                  "The programmes shown include CBSE, ICSE, Telangana SSC, Cambridge and IB. Contact Inspire for class details."
                }
              </p>
            </details>
            <details>
              <summary>{"Where are classes held?"}</summary>
              <p>
                {
                  "At the home-based tuition centre in East Marredpally, opposite the HMWS Water Tank, near Shenoy Hospital."
                }
              </p>
            </details>
            <details>
              <summary>{"Can I ask for a demo?"}</summary>
              <p>
                {
                  "Yes. Ask Inspire about a demo class and the available time."
                }
              </p>
            </details>
            <details>
              <summary>{"What are the fees?"}</summary>
              <p>
                {
                  "Fees depend on the class, subjects and batch. Contact Inspire for current details."
                }
              </p>
            </details>
            <details>
              <summary>{"Do you offer online or home visits?"}</summary>
              <p>
                {
                  "The shared brief describes students coming to the tutor's home. Other formats are not confirmed."
                }
              </p>
            </details>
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
            {["Maths", "Science", "Social", "Hindi", "English", "Telugu", "MPC", "BiPC", "CEC", "MEC"].map((subject) => (
              <Link key={subject} to={`/study-materials?subject=${encodeURIComponent(subject)}`}>
                <span aria-hidden="true">✦</span><strong>{subject}</strong><small>Explore papers →</small>
              </Link>
            ))}
          </div>
          <div className="centerbtn">
            <Link className="button outline" to="/study-materials">
              {"Explore study materials"}
            </Link>
          </div>
        </div>
      </section>
      <ResultsSection preview published={results} />
      <Reviews preview extraReviews={reviews} />

      <CTA onEnquire={onEnquire} />
      <section className="section contact">
        <div className="wrap">
          <ContactDetails />
        </div>
      </section>
    </>
  );
}



