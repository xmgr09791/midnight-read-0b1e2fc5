import { useEffect, useState } from "react";

export const useDevToolsProtection = () => {
  const [devToolsOpen, setDevToolsOpen] = useState(false);

  useEffect(() => {
    // Disable right-click
    const preventContext = (e: MouseEvent) => e.preventDefault();

    // Disable keyboard shortcuts (F12, Ctrl+Shift+I, Ctrl+U, etc.)
    const preventKeys = (e: KeyboardEvent) => {
      if (
        e.key === "F12" ||
        (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "J" || e.key === "C")) ||
        (e.ctrlKey && e.key === "u") ||
        (e.metaKey && e.altKey && (e.key === "I" || e.key === "J" || e.key === "C"))
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    // Disable text selection & drag on video area
    const preventSelect = (e: Event) => e.preventDefault();

    document.addEventListener("contextmenu", preventContext);
    document.addEventListener("keydown", preventKeys);
    document.addEventListener("selectstart", preventSelect);
    document.addEventListener("dragstart", preventSelect);

    return () => {
      document.removeEventListener("contextmenu", preventContext);
      document.removeEventListener("keydown", preventKeys);
      document.removeEventListener("selectstart", preventSelect);
      document.removeEventListener("dragstart", preventSelect);
    };
  }, []);

  return { devToolsOpen };
};
