import React, { useEffect, useRef } from "react";

const chapters = [
  {
    number: "01", label: "Start with understanding", title: "First, make sense of the lesson.",
    text: "Students read the lesson concepts and work through the topic in their own words. When something is unclear, the teacher explains the idea in more detail before moving on.",
    detail: "In Mathematics, practice can begin with school homework. Advanced chapters may be explored according to the child's interest.",
  },
  {
    number: "02", label: "A second way to learn", title: "Questions turn learning into recall.",
    text: "Students learn the lesson's questions and answers. If an answer is difficult to understand, it is explained step by step. Each lesson ends with a chapter test.",
    detail: "The programme uses both concept-led explanation and question-and-answer practice according to the subject.",
  },
  {
    number: "03", label: "Practice that stays", title: "Write it. Say it. Remember it.",
    text: "Written and oral tests are a compulsory part of the routine. Regular revision helps students practise presenting answers, improve writing speed and build an exam-writing habit.",
    detail: "The intended benefits include better time management, stronger retention during revision and less exam fear.",
  },
  {
    number: "04", label: "A rhythm for the week", title: "Every subject gets its time.",
    text: "Classes run Monday to Friday from 6:00 PM to 8:30 PM and Saturday from 5:00 PM to 7:00 PM. Social Studies, Mathematics and Science have regular weekday slots; languages receive focused time on Friday and Saturday.",
    detail: "The subject plan may change to suit a child's interests and school timetable.",
  },
  {
    number: "05", label: "Ready for school exams", title: "The plan follows the learner.",
    text: "During exam periods, Inspire follows the school's exam timetable. Students can share marked answer scripts so the teacher can review presentation and give feedback.",
    detail: "English, Hindi and Telugu sessions focus on reading, learning and writing practice.",
  },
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
    <div className="wrap programme-story-stack">
      {chapters.map((chapter, index) => <article className="programme-story-card" key={chapter.number} style={{ "--card-index": index }}>
        <div className="programme-story-number">{chapter.number} <span>/ {chapters.length.toString().padStart(2, "0")}</span></div>
        <div className="programme-story-copy">
          <div className="kicker">{chapter.label}</div>
          <h2>{chapter.title}</h2>
          <p>{chapter.text}</p>
          <small>{chapter.detail}</small>
        </div>
      </article>)}
    </div>
    <div className="wrap programme-schedule">
      <div><div className="kicker">THE WEEKLY PLAN</div><h2>A place for <em>every subject.</em></h2><p>Times may be adjusted around a student's interests and school schedule.</p></div>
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
