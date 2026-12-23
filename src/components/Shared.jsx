import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import reference from "../data/reference.json";
import { faqsForPage } from "../lib/faqs.js";
import { supabase } from "../lib/supabase.js";
import { formatIndianMobile, preferredTimes, studentClasses, subjects, weeklySubjectOptions, validateEnquiry } from "../lib/validation.js";

export const navItems = [
  ["/", "Home"],
  ["/why-inspire", "Why Inspire?"],
  ["/results", "Inspire Programme"],
  ["/classes", "Classes"],
  ["/study-materials", "Study Materials"],
  ["/reviews", "Reviews"],
  ["/gallery", "Gallery"],
  ["/contact", "Contact"],
];
export const whatsapp = "https://wa.me/919912342261";
export const directions = reference.location.directionsUrl;

export function ExternalLink({ children, ...props }) {
  return (
    <a target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
}

export function Header({ onEnquire, latestPaper }) {
  const [open, setOpen] = useState(false);
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const location = useLocation();
  const menuRef = useRef(null);
  const headerRef = useRef(null);
  const noticeRef = useRef(null);
  useEffect(() => {
    const measure = () => {
      const headerHeight = headerRef.current?.getBoundingClientRect().height || 0;
      const noticeHeight = noticeRef.current?.getBoundingClientRect().height || 0;
      document.documentElement.style.setProperty("--site-header-height", `${headerHeight}px`);
      document.documentElement.style.setProperty("--site-top-height", `${headerHeight + noticeHeight}px`);
    };
    measure();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (headerRef.current) observer?.observe(headerRef.current);
    if (noticeRef.current) observer?.observe(noticeRef.current);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [latestPaper, noticeDismissed]);
  useEffect(() => setOpen(false), [location]);
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      {latestPaper && !noticeDismissed && <div ref={noticeRef} className="paper-notice">
        <span>New paper: {latestPaper.title}</span>
        <Link to={`/study-materials?board=${encodeURIComponent(latestPaper.board || "")}&class=${encodeURIComponent(latestPaper.class_level || "")}&subject=${encodeURIComponent(latestPaper.subject || "")}`}>View →</Link>
        <button type="button" aria-label="Dismiss paper notice" onClick={() => setNoticeDismissed(true)}>×</button>
      </div>}
      <header
        ref={headerRef}
        className="site-header"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setOpen(false);
            menuRef.current?.focus();
          }
        }}
      >
        <Link className="logo" to="/" aria-label="Inspire Educational Institutions, Learn to Lead — home">
          <span className="logo-crop">
            <img className="logo-image logo-image--light" src="/assets/inspire-logo-light.png" alt="Inspire Educational Institutions — Learn to Lead" width="2094" height="751" />
            <img className="logo-image logo-image--dark" src="/assets/inspire-logo-dark.png" alt="Inspire Educational Institutions — Learn to Lead" width="2095" height="751" />
          </span>
          <span className="logo-tagline"> Educational Institution (Tuition Centre)</span>
        </Link>
        <nav
          id="primary-nav"
          aria-label="Primary navigation"
          className={open ? "open" : ""}
        >
          {navItems.map(([path, label]) => (
            <NavLink key={path} to={path} end>
              {label}
            </NavLink>
          ))}
          <button
            className="mobile-enquire button orange"
            onClick={() => {
              setOpen(false);
              onEnquire();
            }}
          >
            Enquire
          </button>
        </nav>
        <button className="navcta" onClick={onEnquire}>
          Enquire
        </button>
        <button
          id="menu"
          ref={menuRef}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-controls="primary-nav"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "×" : "☰"}
        </button>
      </header>
    </>
  );
}

export function Footer({ onEnquire, showContactControls = true }) {
  return (
    <>
      <footer>
        <div className="wrap footergrid">
          <div>
            <Link className="logo footer-logo" to="/" aria-label="Inspire home">
              <span className="logo-crop"><img src="/assets/inspire-logo-dark.png" alt="Inspire Educational Institutions" width="2095" height="751" /></span>
            </Link>
            <p>
              Personal attention. Stronger concepts.
              <br />
              Confident learners.
            </p>
            <p>Since 2013 · East Marredpally, Secunderabad.</p>
          </div>
          <div>
            <b>Explore</b>
            {navItems.slice(1).map(([path, label]) => (
              <Link key={path} to={path}>
                {label}
              </Link>
            ))}
            <Link to="/faq">Frequently asked questions</Link>
          </div>
          <div>
            <b>Contact</b>
            <a href="tel:+919912342261">+91 99123 42261</a>
            <a href="tel:+919912342265">+91 99123 42265</a>
            <ExternalLink href={whatsapp}>WhatsApp</ExternalLink>
            <ExternalLink href={directions}>Get directions</ExternalLink>
          </div>
        </div>
        <div className="wrap footbottom">
          © {new Date().getFullYear()} Inspire Educational Institutions{" "}
          <span>Learn to Lead ·</span>
        </div>
      </footer>
      {showContactControls && <>
        <a className="call-float" href="tel:+919912342261" aria-label="Call Inspire on +91 99123 42261" title="Call Inspire">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.79a2 2 0 0 1-.45 2.11L8.09 9.89a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.89.34 1.83.58 2.79.7A2 2 0 0 1 22 16.92z" />
          </svg>
        </a>
        <ExternalLink
          className="whatsapp-float"
          href={whatsapp}
          aria-label="Chat with Inspire on WhatsApp"
        >
          <img src="/assets/whatsapp.svg" width="30" height="30" alt="" />
        </ExternalLink>
        <div className="mobilebar">
          <a href="tel:+919912342261">Call</a>
          <ExternalLink href={whatsapp}>WhatsApp</ExternalLink>
          <button onClick={onEnquire}>Enquire</button>
        </div>
      </>}
    </>
  );
}

export function PageHero({ title, intro, label, className = "", headingLevel = 1, id }) {
  const { pathname } = useLocation();
  const photos = {
    "/why-inspire": "why-parents-classroom.jpg",
    "/classes": "classroom-mentor.jpg",
    "/study-materials": "study-materials-banner.jpg",
    "/reviews": "reviews-learning.jpeg",
    "/gallery": "gallery/classroom.jpg",
    "/contact": "contact-children.jpeg",
    "/faq": "gallery/study-activities.jpg",
    "/results": "inspire-study-session.jpg",
  };
  const photo = photos[pathname];
  const inlinePhoto = pathname === "/study-materials" || pathname === "/contact";
  const photoDescriptions = {
    "/reviews": "A teacher helping a child read and learn",
    "/contact": "Two children holding their school books",
    "/study-materials": "A child with colourful study books and smaller scenes of guided learning",
  };
  return (
    <section id={id} className={`section page-hero ${photo ? "photo-banner" : ""} ${photo && !inlinePhoto ? "background-banner" : ""} ${className}`.trim()} style={photo && !inlinePhoto ? { "--page-hero-photo": `url("/assets/${photo}")` } : undefined}>
      {photo && inlinePhoto && <img className="banner-photo" src={`/assets/${photo}`} alt={photoDescriptions[pathname] || "Learning at Inspire Educational Institutions"} fetchPriority="high" />}
      <div className="wrap">
        <div className="breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span>{label || title}</span>
        </div>
        <div className="kicker">
          INSPIRE EDUCATIONAL INSTITUTIONS · LEARN TO LEAD
        </div>
        {headingLevel === 2 ? <h2>{title}</h2> : <h1>{title}</h1>}
        <p>{intro}</p>
      </div>
    </section>
  );
}

export function SectionHeading({ kicker, title, children }) {
  return (
    <div className="sectiontop">
      <div>
        {kicker && <div className="kicker">{kicker}</div>}
        <h2>{title}</h2>
      </div>
      {children && <p>{children}</p>}
    </div>
  );
}

export function CTA({ onEnquire }) {
  return (
    <section className="section">
      <div className="wrap">
        <div className="cta">
          <div className="kicker">LET’S CONNECT</div>
          <h2>
            A little guidance.
            <br />
            <em>A lot of possibility.</em>
          </h2>
          <p>
            Tell us your child’s class, board, and subjects. Let’s find the
            right next step together.
          </p>
          <div className="actions">
            <button className="button orange" onClick={onEnquire}>
              Enquire about a demo
            </button>
            <a className="button ghost" href="tel:+919912342261">
              Call us
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Dialog({
  children,
  onClose,
  title,
  className = "",
  onKeyDown,
}) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    const element = ref.current;
    element.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      element.close();
      document.body.style.overflow = oldOverflow;
      previous?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`react-dialog ${className}`}
      aria-label={title}
      onKeyDown={onKeyDown}
      onCancel={(event) => {
        event.preventDefault();
        closeRef.current();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeRef.current();
      }}
    >
      <button
        className="close"
        autoFocus
        onClick={onClose}
        aria-label={`Close ${title}`}
      >
        ×
      </button>
      {children}
    </dialog>
  );
}

export function EnquiryForm({ initial = {}, onSuccess, source = "contact" }) {
  const [status, setStatus] = useState("");
  const [errors, setErrors] = useState({});
  const [pending, setPending] = useState(false);
  const [handoff, setHandoff] = useState("");
  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const { errors: nextErrors, values } = validateEnquiry(Object.fromEntries(new FormData(form)));
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setStatus("Please correct the highlighted fields.");
      form.elements.namedItem(Object.keys(nextErrors)[0])?.focus();
      return;
    }
    setPending(true);
    setStatus("");
    setHandoff("");
    const url = `${whatsapp}?text=${encodeURIComponent(`Hello Inspire, I would like to enquire about tuition.\nParent: ${values.parentName}\nPhone: ${values.phone}\nClass: ${values.studentClass}\nSubject: ${values.subject}\nPreferred time: ${values.preferredTime}`)}`;
    setHandoff(url);
    try {
      let saved = false;
      if (supabase) {
        const lead = {
          parent_name: values.parentName,
          phone: values.phone,
          student_class: values.studentClass,
          subject: values.subject,
          preferred_time: values.preferredTime,
          source,
        };
        let { error } = await supabase.from("site_leads").insert(lead);
        if (error?.code === "23514" && error.message?.includes("site_leads_phone_check")) {
          ({ error } = await supabase.from("site_leads").insert({ ...lead, phone: values.phone.slice(3) }));
        }
        if (error) throw error;
        saved = true;
      } else if (import.meta.env.VITE_LEAD_ENDPOINT) {
        const endpoint = import.meta.env.VITE_LEAD_ENDPOINT;
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
          signal: AbortSignal.timeout(15000),
        });
        if (!response.ok || (await response.json()).status !== "success")
          throw new Error("save");
        saved = true;
      }
      if (saved) {
        try {
          localStorage.setItem("inspire_lead_saved", "yes");
        } catch {
          /* Storage may be disabled. */
        }
        setStatus(
          "Your enquiry has been saved. You can also contact us on WhatsApp.",
        );
        onSuccess?.();
      } else {
        setStatus(
          "Online saving is unavailable. Use the WhatsApp button below and press Send there, or call us.",
        );
      }
    } catch {
      setStatus(
        "We could not save your enquiry. Use the WhatsApp button below and press Send there, or call +91 99123 42261.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <form className="enquiry-form" onSubmit={submit} noValidate onChange={(event) => {
      const name = event.target.name;
      if (name && errors[name]) setErrors((current) => ({ ...current, [name]: "" }));
      if (handoff) setHandoff("");
    }}>
      <label>
        Parent’s name
        <input
          name="parentName"
          autoComplete="name"
          placeholder="Your name"
          maxLength={80}
          aria-invalid={Boolean(errors.parentName)}
          aria-describedby={errors.parentName ? "parent-name-error" : undefined}
          required
        />
        {errors.parentName && <span id="parent-name-error" className="field-error">{errors.parentName}</span>}
      </label>
      <label>
        Phone number
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="+91 98765 43210"
          maxLength={22}
          onBlur={(event) => { event.currentTarget.value = formatIndianMobile(event.currentTarget.value); }}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? "phone-error" : undefined}
          required
        />
        {errors.phone && <span id="phone-error" className="field-error">{errors.phone}</span>}
      </label>
      <div className="two">
        <label>
          Student’s class
          <select
            name="studentClass"
            defaultValue={initial.studentClass || ""}
            aria-invalid={Boolean(errors.studentClass)}
            aria-describedby={errors.studentClass ? "student-class-error" : undefined}
            required
          >
            <option value="">Select class</option>
            {studentClasses.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          {errors.studentClass && <span id="student-class-error" className="field-error">{errors.studentClass}</span>}
        </label>
        <label>
          Subject
          <select name="subject" aria-label="Subject" defaultValue={initial.subject || ""} aria-invalid={Boolean(errors.subject)} aria-describedby={errors.subject ? "subject-error" : undefined} required>
            <option value="">Select subject</option>
            <optgroup label="Weekly subject plan">
              {weeklySubjectOptions.map((value) => <option key={value}>{value}</option>)}
            </optgroup>
            <optgroup label="Individual subjects">
              {subjects.map((value) => <option key={value}>{value}</option>)}
            </optgroup>
          </select>
          {errors.subject && <span id="subject-error" className="field-error">{errors.subject}</span>}
        </label>
      </div>
      <label>
        Preferred time
        <select name="preferredTime" required defaultValue="" aria-invalid={Boolean(errors.preferredTime)} aria-describedby={errors.preferredTime ? "preferred-time-error" : undefined}>
          <option value="">Select batch and time</option>
          <optgroup label="Batch timings">
            {preferredTimes.filter((value) => value !== "Call to discuss").map((value) => <option key={value}>{value}</option>)}
          </optgroup>
          <option>Call to discuss</option>
        </select>
        {errors.preferredTime && <span id="preferred-time-error" className="field-error">{errors.preferredTime}</span>}
      </label>
      <button type="submit" className="button orange submit" disabled={pending}>
        {pending ? "Sending…" : "Send enquiry"}
      </button>
      {status && <p role={Object.keys(errors).some((key) => errors[key]) || status.includes("could not") || status.includes("unavailable") ? "alert" : "status"}>{status}</p>}
      {handoff && (
        <ExternalLink className="button outline" href={handoff}>
          Continue on WhatsApp
        </ExternalLink>
      )}
      <small>
        By submitting, you agree to be contacted about this tuition enquiry.
        Batch availability will be confirmed by the centre.
      </small>
    </form>
  );
}

export function EnquiryDialog({ onClose, initial }) {
  return (
    <Dialog
      title="tuition enquiry"
      onClose={onClose}
      className="enquiry-dialog"
    >
      <div className="dialog-side">
        <div className="kicker">INSPIRE EDUCATIONAL INSTITUTIONS</div>
        <h2>
          A little guidance.
          <br />
          <em>A lot of possibility.</em>
        </h2>
        <p>Share a few details so we can discuss your child’s tuition needs.</p>
        <small>Since 2013 · East Marredpally</small>
      </div>
      <div className="dialog-main">
        <div className="kicker">LET’S GET STARTED</div>
        <h2>Enquire about a demo</h2>
        <p>Just a few details. No account needed.</p>
        <EnquiryForm initial={initial} source="dialog" />
      </div>
    </Dialog>
  );
}

export function FilterButtons({ label, options, value, onChange }) {
  return (
    <div className="filter-buttons" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function FAQItem({ item }) {
  const [open, setOpen] = useState(false);
  return (
    <details
      open={open}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setOpen(false);
      }}
    >
      <summary onClick={(event) => {
        event.preventDefault();
        setOpen((current) => !current);
      }}>{item.question}</summary>
      <p>{item.answer}</p>
      {item.id === "faq-5" && (
        <Link className="textbtn" to="/classes#schedule">
          View batch timings
        </Link>
      )}
    </details>
  );
}

export function FAQ({ page = "/faq", extraFaqs = [] }) {
  const allItems = faqsForPage(page, extraFaqs);
  return (
    <section className="section cream" id="faq">
      <div className="wrap split faq">
        <div>
          <div className="kicker">YOUR QUESTIONS, ANSWERED</div>
          <h2>
            Before you
            <br />
            <em>get started.</em>
          </h2>
          <p>Classes, teaching, fees, and the everyday details.</p>
        </div>
        <div>
          {allItems.map((item) => <FAQItem key={item.id} item={item} />)}
        </div>
      </div>
    </section>
  );
}
