/**
 * Splits a line of text into per-word masks so a parent animation can slide
 * each word up from behind its own clip edge. Purely presentational (works in
 * Server Components); the owning component animates `[data-word]`.
 *
 * Words stay as real text separated by real spaces, so the heading reads and
 * wraps normally for screen readers, search engines and copy/paste.
 */
export function SplitWords({ text }: { text: string }) {
  const words = text.split(" ");

  return words.map((word, index) => (
    <span key={index}>
      {/* pb/-mb keeps descenders (g, y, p) inside the clip area. */}
      <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
        <span data-word="" className="inline-block">
          {word}
        </span>
      </span>
      {index < words.length - 1 && " "}
    </span>
  ));
}
