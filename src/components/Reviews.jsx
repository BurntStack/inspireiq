import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import google from "../data/reviews.json";
import { ExternalLink, SectionHeading } from "./Shared.jsx";

function ReviewCard({ review, duplicate = false }) {
  return <article className="review-card">
    <div className="review-card-head">
      <span className="review-avatar" aria-hidden="true">{review.author.split(" ").map((word) => word[0]).slice(0, 2).join("")}</span>
      <div>
        {review.authorUrl && !duplicate ? <ExternalLink className="review-author" href={review.authorUrl}>{review.author}</ExternalLink> : <strong className="review-author">{review.author}</strong>}
        <time dateTime={review.date}>{review.date && new Date(review.date).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "UTC" })}</time>
      </div>
      <span className="google-g" aria-label={review.manual ? "Shared by Inspire" : "Google"}>{review.manual ? "I" : "G"}</span>
    </div>
    {review.rating && <span className="stars" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>}
    <blockquote>“{review.text}{review.isExcerpt ? "…" : ""}”</blockquote>
    <div className="review-source">
      <span>{review.isExcerpt ? "Original Google review excerpt" : "Shared by Inspire"}</span>
      {review.url && (duplicate ? <span className="review-duplicate-link">Read original review</span> : <ExternalLink href={review.url}>Read original review</ExternalLink>)}
    </div>
  </article>;
}

export default function Reviews({ preview = false, extraReviews = [] }) {
  const track = useRef(null);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const rows = [
    ...(extraReviews.length ? [] : google.reviews.filter((review) => review.rating === 5)),
    ...extraReviews.map((item) => ({
      id: item.id,
      author: item.title,
      text: item.description,
      url: item.source_url,
      rating: item.rating,
      date: item.created_at?.slice(0, 10),
      isExcerpt: false,
      manual: true,
    })),
  ].slice(0, 5);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(media.matches);
    change();
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    if (paused || focused || reduced || rows.length === 0) return;
    let frame;
    let last;
    const advance = (time) => {
      const node = track.current;
      if (node && !document.hidden) {
        const bounds = node.getBoundingClientRect();
        const first = node.querySelector(".review-loop-set");
        if (bounds.bottom > 0 && bounds.top < innerHeight && first) {
          node.scrollLeft += Math.min(time - (last || time), 64) * .035;
          const cycle = first.offsetWidth + 20;
          if (cycle && node.scrollLeft >= cycle) node.scrollLeft -= cycle;
        }
      }
      last = time;
      frame = requestAnimationFrame(advance);
    };
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [paused, focused, reduced, rows.length]);
  function move(direction) {
    setPaused(true);
    const node = track.current;
    const distance = (node.querySelector("article")?.offsetWidth || 350) + 20;
    const cycle = (node.querySelector(".review-loop-set")?.offsetWidth || 0) + 20;
    if (direction < 0 && node.scrollLeft < distance / 2 && cycle) node.scrollLeft += cycle;
    node.scrollBy({
      left: direction * distance,
      behavior: reduced ? "instant" : "smooth",
    });
  }
  return (
    <section className="section cream" id="reviews">
      <div className="wrap">
        <SectionHeading
          kicker="WORDS FROM OUR COMMUNITY"
          title={
            <>
              Real experiences.
              <br />
              <em>In their own words.</em>
            </>
          }
        >
          Read feedback shared by Inspire and selected public Google reviews.
        </SectionHeading>
        <div className="review-summary">
          <div>
            <span className="google-word">Google</span>
            <strong>
              {google.rating.toFixed(1)} <span>/ 5</span>
            </strong>
            <span
              className="stars"
              aria-label={`${google.rating} out of 5 stars`}
            >
              ★★★★★
            </span>
            <p>
              {google.count} reviews · Checked{" "}
              {new Date(google.checkedOn).toLocaleDateString("en-IN", {
                dateStyle: "medium",
                timeZone: "UTC",
              })}
            </p>
          </div>
          <ExternalLink href={google.source} className="button outline">
            Read all Google reviews
          </ExternalLink>
        </div>
        <div className="review-controls">
          <span className="review-hint">Reviews move continuously. Use Pause or focus the cards to stop.</span>
          <button aria-label="Previous reviews" onClick={() => move(-1)}>
            ‹
          </button>
          <button
            className="pause-reviews"
            aria-label={
              paused ? "Play review scrolling" : "Pause review scrolling"
            }
            aria-pressed={paused}
            disabled={reduced}
            onClick={() => setPaused(!paused)}
          >
            {paused || reduced ? "Play" : "Pause"}
          </button>
          <button aria-label="Next reviews" onClick={() => move(1)}>
            ›
          </button>
        </div>
        <div
          className="review-grid"
          ref={track}
          role="region"
          aria-label="Google review cards"
          tabIndex={0}
          onFocus={() => setFocused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              setFocused(false);
          }}
          onTouchStart={() => setPaused(true)}
          onKeyDown={(event) => {
            if (
              event.target === event.currentTarget &&
              ["ArrowLeft", "ArrowRight"].includes(event.key)
            ) {
              event.preventDefault();
              move(event.key === "ArrowLeft" ? -1 : 1);
            }
          }}
        >
          <div className="review-loop-set">
            {rows.map((review) => <ReviewCard review={review} key={review.id} />)}
          </div>
          <div className="review-loop-set" aria-hidden="true" inert>
            {rows.map((review) => <ReviewCard review={review} duplicate key={`copy-${review.id}`} />)}
          </div>
        </div>
        <p className="source-note">{extraReviews.length ? "Feedback selected and shared by Inspire. Visit Google for public reviews and current ratings." : "Public Google review excerpts. Ratings and counts may change; visit Google for the latest feedback."}</p>
        {preview && (
          <div className="centerbtn">
            <Link className="button outline" to="/reviews">
              Explore all reviews
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

