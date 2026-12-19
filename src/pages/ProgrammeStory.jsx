import React, { useEffect, useRef } from "react";

const methods = [
  ["Reading the lesson concepts (as per subject)", "Understanding the topic", "Detailed explanation of topics/concepts if not understood", "Maths direct practice (from school homework) Advanced chapters will also be covered based on the child's interest"],
  ["Learning Question & Answers", "Explanation of Q&A if not understood", "Chapter-end test after every lesson", "Written & Oral Tests (Compulsory)"],
];
const chapters = [
  { number: "01", label: "Method of Explanation", title: "Method 1", points: methods[0], ordered: true },
  { number: "02", label: "Method of Explanation", title: "Method 2", points: methods[1], ordered: true },
  { number: "03", label: "Inspire Programme", title: "Benefits of the Programme", points: ["Improves time management skills.", "Enhances writing ability.", "Boosts speed and retention during revision.", "Builds exam-writing habit.", "Helps overcome exam fear."] },
  { number: "04", label: "Class Timings", title: "Languages (Friday & Saturday)", text: "English, Hindi, and Telugu – Focus on reading, learning, and writing practice skills.", points: ["Monday to Friday:6:00 PM – 8:30 PM", "Saturday: 5:00 PM – 7:00 PM"] },
  { number: "05", label: "Inspire Programme", title: "Notes", points: ["Subject schedule can be adjusted based on the child’s interest and school timetable.", "Explanations are learning-based for better understanding.", "During exam periods, the school’s exam timetable will be followed.", "If the child shares school exam answer scripts, we will analyze their presentation and provide feedback."] },
];

export default function ProgrammeStory() {
  const storyRef = useRef(null);
  useEffect(() => {
    const story = storyRef.current;
    if (!story || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cards = story.querySelectorAll('.programme-story-card');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    cards.forEach((card) => observer.observe(card));
    story.classList.add('programme-story--animated');
    return () => observer.disconnect();
  }, []);
  return <section ref={storyRef} className="programme-story" aria-labelledby="programme-story-title">
    <div className="wrap programme-story-heading">
      <div className="kicker">THE INSPIRE PROGRAMME</div>
      <h1 id="programme-story-title">A learning journey, <em>one clear step at a time.</em></h1>
      <p>Explore how lessons move from understanding to practice, revision and exam confidence.</p>
      <span aria-hidden="true">Scroll to explore ↓</span>
    </div>
    <div className="wrap programme-method-table table-scroll">
      <table>
        <caption>Method of Explanation</caption>
        <thead><tr><th scope="col">Method 1</th><th scope="col">Method 2</th></tr></thead>
        <tbody>{methods[0].map((point, index) => <tr key={point}><td>{index + 1}. {point}</td><td>{index + 1}. {methods[1][index]}</td></tr>)}</tbody>
      </table>
    </div>
    <div className="wrap programme-story-stack">
      {chapters.map((chapter, index) => <article className="programme-story-card" key={chapter.number} style={{ "--card-index": index }}>
        <div className="programme-story-number">{chapter.number} <span>/ {chapters.length.toString().padStart(2, "0")}</span></div>
        <div className="programme-story-copy">
          <div className="kicker">{chapter.label}</div>
          <h2>{chapter.title}</h2>
          {chapter.text && <p>{chapter.text}</p>}
          {chapter.ordered ? <ol>{chapter.points.map((point) => <li key={point}>{point}</li>)}</ol> : <ul>{chapter.points.map((point) => <li key={point}>{point}</li>)}</ul>}
        </div>
      </article>)}
    </div>
    <div className="wrap programme-schedule">
      <div><div className="kicker">SUBJECT-WISE SCHEDULE</div><h2>A place for <em>every subject.</em></h2><p>Times may be adjusted around a student's interests and school schedule.</p></div>
      <div className="table-scroll"><table>
        <thead><tr><th scope="col">Days</th><th scope="col">Time</th><th scope="col">Subject</th></tr></thead>
        <tbody>
          <tr><td>Monday–Thursday</td><td>6:00–6:30 PM</td><td>Social Studies</td></tr>
          <tr><td>Monday–Friday</td><td>6:30–7:30 PM</td><td>Mathematics</td></tr>
          <tr><td>Monday–Friday</td><td>7:30–8:30 PM</td><td>Science</td></tr>
          <tr><td>Friday</td><td>6:00–7:00 PM</td><td>Maths or Science</td></tr>
          <tr><td>Friday</td><td>7:00–8:30 PM</td><td>English & Telugu</td></tr>
          <tr><td>Saturday</td><td>5:00–7:00 PM</td><td>Hindi / Telugu</td></tr>
        </tbody>
      </table></div>
    </div>
  </section>;
}
