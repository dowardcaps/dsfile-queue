"use client";

import { useEffect } from "react";

interface Shortcuts {
  onNext: () => void;
  onPrevious: () => void;
  onPrint: () => void;
}

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;
}

/** Arrow keys move through the list. Ctrl/Cmd+P prints the previewed file only. */
export function useKeyboardShortcuts({ onNext, onPrevious, onPrint }: Shortcuts) {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "p") {
        event.preventDefault();
        onPrint();
        return;
      }

      if (isTyping(event.target)) return;

      if (event.key === "ArrowDown") {
        event.preventDefault();
        onNext();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        onPrevious();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onNext, onPrevious, onPrint]);
}
