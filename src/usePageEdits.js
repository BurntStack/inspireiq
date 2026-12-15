import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "./lib/supabase.js";
import { applyPageEdits } from "./lib/pageFields.js";

export function usePageEdits() {
  const [edits, setEdits] = useState([]);
  const reload = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from("site_page_edits").select("*");
    if (!error) setEdits(data || []);
  }, []);
  useEffect(() => { void reload(); }, [reload]);
  return { edits, reload };
}

export function PageEditsEffect({ edits }) {
  const location = useLocation();
  useLayoutEffect(() => {
    if (location.pathname === "/admin") return;
    const main = document.getElementById("main-content");
    if (!main) return;
    let scheduled = 0;
    const apply = () => applyPageEdits(main, location.pathname, edits);
    const observer = new MutationObserver(() => {
      if (scheduled) return;
      scheduled = requestAnimationFrame(() => {
        scheduled = 0;
        apply();
      });
    });
    apply();
    observer.observe(main, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["src"] });
    return () => { observer.disconnect(); if (scheduled) cancelAnimationFrame(scheduled); };
  }, [location.pathname, edits]);
  return null;
}
