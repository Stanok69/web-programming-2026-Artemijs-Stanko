import type { ReactNode } from "react";

// Atbalsta TIKAI **treknrakstu** un jaunas rindas. Nekāda HTML.
// Teksts paliek teksts — React to ekranē, tāpēc <img onerror=...> parādās kā burti.
export function renderRichText(text: string): ReactNode[] {
  return text.split("\n").map((line, lineIndex) => (
    <span key={lineIndex}>
      {lineIndex > 0 && <br />}
      {line.split("**").map((part, partIndex) =>
        // Nepāra daļas ir starp ** un **.
        partIndex % 2 === 1 ? <strong key={partIndex}>{part}</strong> : part,
      )}
    </span>
  ));
}
