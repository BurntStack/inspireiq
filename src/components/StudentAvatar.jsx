import React from "react";

export default function StudentAvatar({ gender }) {
  const female = gender === "female";
  const label = female ? "Female student illustration" : gender === "male" ? "Male student illustration" : "Student illustration";
  const hair = female ? "#3d2730" : "#292c34";
  return <svg className={`student-avatar student-avatar--${gender || "neutral"}`} viewBox="0 0 96 96" role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg">
    <circle cx="48" cy="48" r="48" fill={female ? "#f8dfd9" : "#d7e8f4"} />
    {female && <><path d="M22 47c0-26 11-37 27-37 16 0 27 11 27 37v26H22z" fill={hair} /><circle cx="25" cy="58" r="8" fill={hair} /><circle cx="71" cy="58" r="8" fill={hair} /></>}
    <path d="M13 96c1-22 16-34 35-34s34 12 35 34" fill={female ? "#ed824b" : "#346a93"} />
    <path d="M40 59h16v13c-4 6-12 6-16 0z" fill="#d7956b" />
    <ellipse cx="48" cy="43" rx="22" ry="26" fill="#e9ae85" />
    {female
      ? <path d="M25 40c-2-19 9-30 23-30 17 0 27 12 24 29-9-2-16-7-22-14-5 8-13 13-25 15z" fill={hair} />
      : <path d="M25 39c-3-20 9-30 24-30 17 0 27 12 23 29-5-3-9-7-11-12-12 9-22 12-36 13z" fill={hair} />}
    <circle cx="40" cy="44" r="2" fill="#312b2a" /><circle cx="56" cy="44" r="2" fill="#312b2a" />
    <path d="M42 54c4 3 8 3 12 0" fill="none" stroke="#9b594e" strokeWidth="2" strokeLinecap="round" />
    {female && <><path d="M26 39v18" stroke={hair} strokeWidth="6" strokeLinecap="round" /><path d="M70 39v18" stroke={hair} strokeWidth="6" strokeLinecap="round" /></>}
  </svg>;
}
