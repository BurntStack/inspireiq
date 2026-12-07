import { useCallback, useEffect, useState } from "react";
import { supabase } from "./lib/supabase.js";

export function useContent() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    if (!supabase) return;
    const { data, error: queryError } = await supabase
      .from("site_content")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false });
    if (queryError) {
      if (queryError.code === "PGRST205") {
        setRows([]);
        setError("");
        return;
      }
      setError("Published content is temporarily unavailable. Please contact Inspire for the latest updates.");
      return;
    }
    setRows(data || []);
    setError("");
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { db: supabase, rows, error, reload };
}
