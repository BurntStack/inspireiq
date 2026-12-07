import React from "react";

const defaults = [
  ["Personal Attention", "Students can ask questions freely in a small batch. We pay attention to the topics they find difficult and explain them again with patience."],
  ["Strong Fundamentals", "We build understanding step by step, connecting new lessons to the concepts students already know. This makes later topics easier to approach."],
  ["Regular Practice", "Exercises, revision and chapter checks give students a chance to use what they learn and see where another explanation would help."],
];

export default function Highlights({ items = [] }) {
  return (
    <section className="section" id="why">
      <div className="wrap">
        <div className="sectiontop">
          <div><div className="kicker">THE INSPIRE EXPERIENCE</div><h2>Why families <em>choose Inspire.</em></h2></div>
          <p>Three simple commitments guide how we teach.</p>
        </div>
        <div className="highlight-list">
          {defaults.map(([title, description], index) => {
            const override = items.find((item) => item.title.toLowerCase() === title.toLowerCase());
            return <details key={title}>
              <summary><span>{String(index + 1).padStart(2, "0")}</span>{title}</summary>
              <p>{override?.description || description}</p>
            </details>;
          })}
        </div>
      </div>
    </section>
  );
}
