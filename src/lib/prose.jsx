// Renders prose with backtick-delimited inline code spans.
export function Prose({ text }) {
  if (!text || text.indexOf("`") === -1) return text;
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map(function (part, index) {
    if (part.length >= 2 && part[0] === "`" && part[part.length - 1] === "`") {
      return (
        <code
          key={index}
          className="rounded-[3px] border border-hairline bg-panel/70 px-1.5 py-[1px] text-[0.92em] text-yellow box-decoration-clone"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}
