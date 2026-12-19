import React, { useEffect, useId, useRef, useState } from "react";

export default function MaterialDropdown({ label, value, placeholder, options, onChange }) {
  const id = useId();
  const root = useRef(null);
  const trigger = useRef(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const items = [{ value: "", label: placeholder }, ...options.map((option) => typeof option === "string" ? { value: option, label: option } : option)];
  const selected = Math.max(0, items.findIndex((item) => item.value === value));

  useEffect(() => {
    if (!open) return;
    const dismiss = (event) => { if (!root.current?.contains(event.target)) setOpen(false); };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(`${id}-option-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, id]);

  function pick(index) {
    onChange(items[index].value);
    setOpen(false);
    trigger.current?.focus();
  }

  function onKeyDown(event) {
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      setOpen(true);
      setActive(event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : !open ? selected : Math.max(0, Math.min(items.length - 1, active + (event.key === "ArrowDown" ? 1 : -1))));
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (open) pick(active);
      else { setActive(selected); setOpen(true); }
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const match = items.findIndex((item, index) => index > active && item.label.toLowerCase().startsWith(event.key.toLowerCase()));
      const index = match >= 0 ? match : items.findIndex((item) => item.label.toLowerCase().startsWith(event.key.toLowerCase()));
      if (index >= 0) { event.preventDefault(); setActive(index); setOpen(true); }
    }
  }

  return <div className="material-dropdown" data-page-edit-ignore ref={root} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <span id={`${id}-label`} className="material-dropdown-label">{label}</span>
    <button ref={trigger} type="button" className="material-dropdown-trigger" role="combobox" aria-labelledby={`${id}-label`} aria-expanded={open} aria-haspopup="listbox" aria-controls={`${id}-list`} aria-activedescendant={open ? `${id}-option-${active}` : undefined} onKeyDown={onKeyDown} onClick={() => { setActive(selected); setOpen(!open); }}>
      <span>{items[selected].label}</span><span aria-hidden="true">⌄</span>
    </button>
    {open && <ul id={`${id}-list`} className="material-dropdown-list" role="listbox" aria-labelledby={`${id}-label`}>
      {items.map((item, index) => <li id={`${id}-option-${index}`} key={item.value} role="option" aria-selected={item.value === value} className={active === index ? "is-active" : ""} onPointerDown={(event) => event.preventDefault()} onClick={() => pick(index)}>{item.label}</li>)}
    </ul>}
  </div>;
}
