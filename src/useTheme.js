import { useEffect, useLayoutEffect, useState } from "react";

export function useTheme() {
  const [deviceDark, setDeviceDark] = useState(() =>
    window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ?? false,
  );
  const active = deviceDark ? "dark" : "light";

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

  return { active };
}
