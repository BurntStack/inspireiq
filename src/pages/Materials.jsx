import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import MaterialDropdown from "../components/MaterialDropdown.jsx";
import practiceResources from "../data/study-materials.json";
import { CTA, Dialog, PageHero, SectionHeading } from "../components/Shared.jsx";

const schoolClasses = ["3", "4", "5", "6", "7", "8", "9", "10", "Inter 1st", "Inter 2nd"];
const sampleBoard = "Board not specified";
const subjectNames = ["Mathematics", "Science", "Social Studies", "English", "Hindi", "Telugu", "MPC", "BiPC", "MEC", "CEC"];
const streamSubjects = {
  MPC: ["Maths-A", "Maths-B", "Physics", "Chemistry"],
  BiPC: ["Botany", "Zoology", "Physics", "Chemistry"],
  MEC: ["Maths-A", "Maths-B", "Economics", "Commerce"],
  CEC: ["Civics", "Economics", "Commerce"],
};
const normalize = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
function matchesSubject(item, value) {
  const name = normalize(item.subject);
  if (value === "Maths-A" || value === "Maths-B") {
    const part = value.endsWith("A") ? "a" : "b";
    return ["maths", "mathematics", "math"].some((prefix) => [part, `1${part}`, `2${part}`, `i${part}`, `ii${part}`].some((suffix) => name === prefix + suffix));
  }
  return name === normalize(value) || (value === "Mathematics" && name === "maths") || (value === "Social Studies" && name === "social");
}
const aliases = { Maths: "Mathematics", Social: "Social Studies" };

function practiceClass(item) {
  const match = item.title.match(/Class (\d+)/);
  if (!match) return "";
  return match[1] === "12" ? "Inter 2nd" : match[1];
}

export default function Materials({ onEnquire, papers = [], contentError = "" }) {
  const [params, setParams] = useSearchParams();
  const [preview, setPreview] = useState(null);
  const uploaded = papers.filter((item) => item.image_url).map((item) => ({
    id: item.id,
    title: item.title,
    description: item.description,
    board: item.board || sampleBoard,
    classLevel: item.class_level || "",
    subject: item.subject || "",
    type: "Question paper",
    fileUrl: item.image_url,
    sample: false,
  }));
  const local = practiceResources.map((item) => ({
    id: item.id,
    title: item.title,
    description: item.description,
    board: sampleBoard,
    classLevel: practiceClass(item),
    subject: item.subject,
    type: item.materialType,
    fileUrl: item.filePath,
    sample: true,
  }));
  const all = [...uploaded, ...local];
  const boardOptions = [...new Set(["CBSE", "SSC", "ICSE", "Cambridge", "Intermediate", sampleBoard, ...all.map((item) => item.board)])];
  const subjectOptions = subjectNames;
  const typeOptions = [...new Set(all.map((item) => item.type))].sort();
  const board = boardOptions.includes(params.get("board")) ? params.get("board") : "";
  const level = schoolClasses.includes(params.get("class")) ? params.get("class") : "";
  const requestedSubject = aliases[params.get("subject")] || params.get("subject");
  const subject = subjectOptions.includes(requestedSubject) ? requestedSubject : "";
  const stream = streamSubjects[subject];
  const streamSubject = stream?.includes(params.get("streamSubject")) ? params.get("streamSubject") : "";
  const mathsYear = level === "Inter 1st" ? "1" : level === "Inter 2nd" ? "2" : "";
  const type = typeOptions.includes(params.get("type")) ? params.get("type") : "";
  const search = (params.get("search") || "").slice(0, 100);
  const rows = all.filter((item) =>
    (!board || item.board === board) &&
    (!level || item.classLevel === level) &&
    (!subject || (stream
      ? ((item.classLevel.startsWith("Inter") || item.board === "Intermediate" || item.subject === subject) && (streamSubject ? matchesSubject(item, streamSubject) : item.subject === subject || stream.some((value) => matchesSubject(item, value)) || (subject === "BiPC" && item.subject === "Biology") || (["MPC", "MEC"].includes(subject) && matchesSubject(item, "Mathematics"))))
      : matchesSubject(item, subject))) &&
    (!type || item.type === type) &&
    (!search || `${item.title} ${item.description} ${item.subject} ${item.type}`.toLowerCase().includes(search.trim().toLowerCase())),
  );

  function choose(key, value) {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key === "subject") next.delete("streamSubject");
    setParams(next);
  }

  return <>
    <PageHero className="study-materials-hero" label="Study Materials" title="Study Materials & Question Papers" intro="Browse Inspire practice resources and published question papers. Filter by board, class, subject, or resource type." />
    <section className="section cream">
      <div className="wrap">
        <SectionHeading kicker="LEARN BEYOND THE CLASSROOM" title={<>Find the right <em>practice.</em></>}>Use any filter in any order. Your choices stay in the page link.</SectionHeading>
        {contentError && <p role="alert" className="material-alert">Published question papers are temporarily unavailable. Local practice resources remain available.</p>}
        <div className="material-quick-access" aria-label="Quick access to study materials">
          <div className="paper-shortcuts" aria-label="Browse by board">
            <span>Study by board</span>
            {["CBSE", "SSC", "ICSE", "Cambridge", "Intermediate"].map((value) => <button type="button" key={value} aria-pressed={board === value} onClick={() => choose("board", value === board ? "" : value)}>{value}</button>)}
          </div>

        </div>
        <div className="paper-picker material-picker">
          <MaterialDropdown label="Board" value={board} placeholder="All boards" options={boardOptions} onChange={(value) => choose("board", value)} />
          <MaterialDropdown label="Class" value={level} placeholder="All classes" options={schoolClasses.map((value) => ({ value, label: value.startsWith("Inter") ? value : `Class ${value}` }))} onChange={(value) => choose("class", value)} />
          <MaterialDropdown label="Subject" value={subject} placeholder="All subjects" options={subjectOptions} onChange={(value) => choose("subject", value)} />
          {stream && <MaterialDropdown label="Stream subject" value={streamSubject} placeholder={`All ${subject} subjects`} options={stream.map((value) => ({ value, label: value.startsWith("Maths-") && mathsYear ? `Maths-${mathsYear}${value.slice(-1)}` : value }))} onChange={(value) => choose("streamSubject", value)} />}
          <MaterialDropdown label="Resource type" value={type} placeholder="All types" options={typeOptions} onChange={(value) => choose("type", value)} />
          <label className="material-search">Search<input aria-label="Search" type="search" value={search} maxLength={100} placeholder="Topic or chapter" onChange={(event) => choose("search", event.target.value)} /></label>
        </div>
        <div className="material-status" data-page-edit-ignore><p role="status">{rows.length} {rows.length === 1 ? "resource" : "resources"} found</p><button type="button" className="textbtn" onClick={() => setParams({})}>Clear filters</button></div>
        {rows.length ? <div className="resource-grid" data-page-edit-ignore>
          {rows.map((item) => <article className="resource-card" key={item.id}>
            <div className="resource-type"><span aria-hidden="true">▤</span><span>{item.type}</span></div>
            <div className="tags"><span>{item.classLevel.startsWith("Inter") ? item.classLevel : `Class ${item.classLevel}`}</span><span>{item.subject}</span><span>{item.board}</span></div>
            <h3>{item.title}</h3><p>{item.description}</p>
            {item.sample && <small className="material-sample-label">Practice resource · Not an official board paper</small>}
            <div className="resource-footer"><div className="actions"><button type="button" className="button outline" onClick={() => setPreview(item)}>Preview</button><a className="button orange" href={item.fileUrl} download>Download PDF</a></div></div>
          </article>)}
        </div> : <div className="empty-state"><h3>No resources match these filters</h3><p>Try clearing a filter or ask Inspire for a paper matching your class and subject.</p><button type="button" className="button orange" onClick={onEnquire}>Request a paper</button></div>}
      </div>
    </section>
    <CTA onEnquire={onEnquire} />
    {preview && <Dialog title="PDF preview" className="pdf-dialog" onClose={() => setPreview(null)}><h2>{preview.title}</h2><p>{preview.sample ? "Practice resource · Not an official board paper" : `${preview.board} · ${preview.classLevel} · ${preview.subject}`}</p><iframe src={preview.fileUrl} title={preview.title} /><p>If the preview does not open, <a href={preview.fileUrl} target="_blank" rel="noopener noreferrer">open the PDF</a> or <a href={preview.fileUrl} download>download it</a>.</p></Dialog>}
  </>;
}
