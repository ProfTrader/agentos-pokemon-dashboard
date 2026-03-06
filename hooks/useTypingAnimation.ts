"use client";

import { useEffect, useRef, useState } from "react";
import { ANIMATION } from "@/lib/constants";

interface TerminalLine {
  type: string;
  text: string;
}

export function useTypingAnimation(lines: TerminalLine[], isVisible: boolean) {
  const [displayedLines, setDisplayedLines] = useState<
    { type: string; text: string }[]
  >([]);
  const [currentLineText, setCurrentLineText] = useState("");
  const [currentLineType, setCurrentLineType] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const hasStarted = useRef(false);

  useEffect(() => {
    if (!isVisible || hasStarted.current) return;
    hasStarted.current = true;
    setIsTyping(true);

    let cancelled = false;

    async function typeLines() {
      for (let i = 0; i < lines.length; i++) {
        if (cancelled) return;

        const line = lines[i];
        setCurrentLineType(line.type);

        for (let j = 0; j <= line.text.length; j++) {
          if (cancelled) return;
          setCurrentLineText(line.text.slice(0, j));
          const delay =
            ANIMATION.TYPE_DELAY_BASE + Math.random() * ANIMATION.TYPE_DELAY_RANDOM;
          await new Promise((resolve) => setTimeout(resolve, delay));
        }

        setDisplayedLines((prev) => [...prev, { type: line.type, text: line.text }]);
        setCurrentLineText("");
        setCurrentLineType("");

        const pause =
          line.type === "comment" && line.text.includes("scan")
            ? ANIMATION.SCAN_PAUSE
            : ANIMATION.LINE_PAUSE;
        await new Promise((resolve) => setTimeout(resolve, pause));
      }

      setIsTyping(false);
    }

    typeLines();

    return () => {
      cancelled = true;
    };
  }, [isVisible, lines]);

  return { displayedLines, currentLineText, currentLineType, isTyping };
}
