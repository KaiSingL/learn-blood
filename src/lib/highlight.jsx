const KEYWORDS = new Set([
  "all",
  "assert",
  "break",
  "catch",
  "const",
  "continue",
  "defer",
  "else",
  "ensures",
  "enum",
  "errdefer",
  "fail",
  "fails",
  "false",
  "fn",
  "for",
  "fork",
  "from",
  "if",
  "impl",
  "in",
  "is",
  "layer",
  "let",
  "linear",
  "loop",
  "match",
  "move",
  "mut",
  "namespace",
  "needs",
  "priv",
  "provide",
  "pub",
  "race",
  "race_ok",
  "requires",
  "return",
  "scope",
  "self",
  "Self",
  "service",
  "struct",
  "test",
  "trait",
  "true",
  "try",
  "type",
  "view",
  "where",
  "while",
]);

const PRIMITIVE_TYPES = new Set([
  "bool",
  "f32",
  "f64",
  "i8",
  "i16",
  "i32",
  "i64",
  "str",
  "u8",
  "u16",
  "u32",
  "u64",
]);

const ASM_OPCODES = new Set([
  "mov",
  "add",
  "cmp",
  "ja",
  "je",
  "test",
  "vpcmpeqb",
  "vpmovmskb",
]);

const TOKEN_RE =
  /(\/\/\/?[^\n]*|r#"(?:[^"]|"(?!#))*"#|b"(?:\\.|[^"\\])*"|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@[A-Za-z_][A-Za-z0-9_.]*|\b\d[\d_]*(?:\.\d+)?(?:u8|u16|u32|u64|i8|i16|i32|i64|f32|f64)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b|[{}()[\].,:;?+\-*/=<>!&|^~]+)/g;

function highlightBlood(code) {
  const out = [];
  let last = 0;
  let match;
  TOKEN_RE.lastIndex = 0;

  while ((match = TOKEN_RE.exec(code)) !== null) {
    if (match.index > last) {
      out.push(code.slice(last, match.index));
    }
    const tok = match[0];
    const nextChar = code[match.index + tok.length] || "";
    let cls = null;

    if (tok.startsWith("//")) {
      cls = "tk-c";
    } else if (
      tok.startsWith('"') ||
      tok.startsWith('b"') ||
      tok.startsWith('r#"') ||
      tok.startsWith("'")
    ) {
      cls = "tk-s";
    } else if (tok.startsWith("@")) {
      cls = "tk-a";
    } else if (/^\d/.test(tok)) {
      cls = "tk-n";
    } else if (KEYWORDS.has(tok)) {
      cls = "tk-k";
    } else if (PRIMITIVE_TYPES.has(tok)) {
      cls = "tk-t";
    } else if (/^[A-Z][A-Za-z0-9_]*$/.test(tok)) {
      cls = "tk-t";
    } else if (/^[a-z_][A-Za-z0-9_]*$/.test(tok) && nextChar === "(") {
      cls = "tk-f";
    } else if (/^[{}()[\].,:;?+\-*/=<>!&|^~]+$/.test(tok)) {
      cls = "tk-p";
    }

    if (cls) {
      out.push(
        <span key={match.index} className={cls}>
          {tok}
        </span>
      );
    } else {
      out.push(tok);
    }
    last = match.index + tok.length;
  }

  if (last < code.length) {
    out.push(code.slice(last));
  }
  return out;
}

function highlightAsm(code) {
  const lines = code.split("\n");
  return lines.map(function (line, lineIdx) {
    const commentIdx = line.indexOf(";");
    const body = commentIdx === -1 ? line : line.slice(0, commentIdx);
    const comment = commentIdx === -1 ? "" : line.slice(commentIdx);

    const parts = body.split(/(\s+|,)/);
    return (
      <span key={lineIdx}>
        {parts.map(function (part, idx) {
          if (!part) return null;
          if (/^[a-z_][a-z0-9_]*:$/.test(part)) {
            return (
              <span key={idx} className="tk-a">
                {part}
              </span>
            );
          }
          if (ASM_OPCODES.has(part)) {
            return (
              <span key={idx} className="tk-k">
                {part}
              </span>
            );
          }
          if (/^\d+$/.test(part)) {
            return (
              <span key={idx} className="tk-n">
                {part}
              </span>
            );
          }
          if (/^(r[a-z0-9]+|e[a-z0-9]+|ymm\d+|\[[^\]]+\])$/.test(part)) {
            return (
              <span key={idx} className="tk-t">
                {part}
              </span>
            );
          }
          return part;
        })}
        {comment ? <span className="tk-c">{comment}</span> : null}
        {lineIdx < lines.length - 1 ? "\n" : ""}
      </span>
    );
  });
}

export function highlight(code, lang = "blood") {
  if (lang === "asm") return highlightAsm(code);
  return highlightBlood(code);
}
