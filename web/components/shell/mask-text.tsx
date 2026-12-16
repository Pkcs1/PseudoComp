/**
 * Word-by-word mask reveal. Each word slides up out of an overflow clip when
 * the surrounding `data-reveal="mask"` element gets `data-revealed` from
 * `scroll-reveal.tsx`. The CSS lives in globals.css (.nc-mask-word).
 * Screen readers get the full text once via the sr-only copy.
 *
 * Pattern adapted from the "Type > Mask/Stagger" exhibit in
 * https://github.com/johnpolacek/museum-of-motion (MIT).
 */
export function MaskText({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span data-reveal="mask" className="block" suppressHydrationWarning>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <span key={`${i}-${word}`}>
            <span className="nc-mask-word" style={{ "--i": i } as React.CSSProperties}>
              <span>{word}</span>
            </span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </span>
  );
}
