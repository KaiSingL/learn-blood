// Tab handling for the exercise editor. Tab indents and Shift+Tab outdents
// without deleting a selection. Escape is handled by the component, which
// moves focus out of the editor so keyboard users are never trapped by Tab.
const INDENT = "    ";

function lineStart(code, index) {
  return code.lastIndexOf("\n", index - 1) + 1;
}

// Returns { code, start, end } with the new selection, or null when an
// outdent would change nothing.
export function applyTabIndent(code, start, end, shiftKey) {
  const firstLine = lineStart(code, start);
  const multiline = code.slice(start, end).indexOf("\n") !== -1;

  if (!shiftKey && !multiline && start === end) {
    return {
      code: code.slice(0, start) + INDENT + code.slice(end),
      start: start + INDENT.length,
      end: end + INDENT.length,
    };
  }

  // Indent or outdent every line the selection touches. A selection ending
  // exactly at a line start does not touch that final line.
  let lastLineEnd = end;
  if (multiline && end > start && code[end - 1] === "\n") {
    lastLineEnd = end - 1;
  }
  const blockEnd = (function () {
    const nextNewline = code.indexOf("\n", lastLineEnd);
    return nextNewline === -1 ? code.length : nextNewline;
  })();
  const lines = code.slice(firstLine, blockEnd).split("\n");

  let firstDelta = 0;
  let totalDelta = 0;
  const nextLines = lines.map(function (line, index) {
    if (!shiftKey) {
      if (index === 0) firstDelta = INDENT.length;
      totalDelta += INDENT.length;
      return INDENT + line;
    }
    const match = line.match(/^(?: {1,4}|\t)/);
    const removed = match ? match[0].length : 0;
    if (index === 0) firstDelta = -removed;
    totalDelta -= removed;
    return line.slice(removed);
  });

  if (totalDelta === 0) return null;

  return {
    code: code.slice(0, firstLine) + nextLines.join("\n") + code.slice(blockEnd),
    start: Math.max(firstLine, start + firstDelta),
    end: Math.max(firstLine, end + totalDelta),
  };
}
