import { useEffect, useLayoutEffect, useState } from "react";

const themeOptions = ["auto", "light", "dark"];
const storageKey = "inspire_theme";
const previousStorageKey = "inspire_admin_theme";

export function useTheme() {
  const [preference, setPreference] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey) || localStorage.getItem(previousStorageKey);
      return themeOptions.includes(saved) ? saved : "auto";
    } catch {
      return "auto";
    }
  });
  const [deviceDark, setDeviceDark] = useState(() =>
    window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ?? false,
  );
  const active = preference === "auto" ? (deviceDark ? "dark" : "light") : preference;

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const update = (event) => setDeviceDark(event.matches);
    setDeviceDark(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = active;
    document.documentElement.style.colorScheme = active;
  }, [active]);

  function choose(next) {
    if (!themeOptions.includes(next)) return;
    setPreference(next);
    try {
      localStorage.setItem(storageKey, next);
      localStorage.removeItem(previousStorageKey);
    } catch {
      // The choice still applies for this visit.
    }
  }

  return { preference, active, choose };
}
