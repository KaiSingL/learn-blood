// Renders prose with backtick-delimited inline code spans.
export function Prose({ text }) {
  if (!text || text.indexOf("`") === -1) return text;
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map(function (part, index) {
    if (part.length >= 2 && part[0] === "`" && part[part.length - 1] === "`") {
      return (
        <code
          key={index}
          className="text-[0.95em] text-yellow [overflow-wrap:anywhere]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}
