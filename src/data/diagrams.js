// One Mermaid flowchart per lesson, sketching the model in words from the
// lesson itself. Rendered to SVG by Pele (see components/Diagram.jsx).
// Arrows show the real relationship the lesson teaches.

export const DIAGRAMS = {
  1: {
    caption: "The signature declares services and failures before the body runs.",
    source: `flowchart LR
  A["namespace hello"] --> B["pub fn main"]
  B --> C["needs Stdio"]
  B --> D["fails IoError"]
  C --> E["write_out with dot path"]`,
  },
  2: {
    caption: "Iteration mode is explicit: borrow, edit in place, or consume.",
    source: `flowchart LR
  A["for x in xs"] --> D["borrow each element"]
  B["for x in mut xs"] --> E["edit in place"]
  C["for x in move xs"] --> F["consume the Vec"]`,
  },
  3: {
    caption: "An enum allows only valid states, and match must cover every variant.",
    source: `flowchart LR
  A["enum Door"] --> B["Open"]
  A --> C["Closed"]
  A --> D["Locked"]
  B --> E["match covers all"]
  C --> E
  D --> E`,
  },
  4: {
    caption: "A view borrows from its origins. The loan ends at the holder's last use.",
    source: `flowchart LR
  A["input x"] --> C["view str result"]
  B["input y"] --> C
  C --> D["loan ends at last use"]
  D --> E["inputs may move or change"]`,
  },
  5: {
    caption: "One failure, three handlings: propagate, default, or turn into a Result.",
    source: `flowchart LR
  A["fail TooBig"] --> B["question mark propagates"]
  A --> C["double question mark defaults"]
  A --> D["try makes Result"]
  D --> E["match Ok or Err"]`,
  },
  6: {
    caption: "The same function runs on host layers in main and in-memory layers in tests.",
    source: `flowchart TB
  A["save_note needs Fs and Clock"] --> B["main: host layers"]
  A --> C["test: MemFs and Clock Fixed"]
  B --> D["real disk and time"]
  C --> E["deterministic, isolated"]`,
  },
  7: {
    caption: "Random actions find the bug, then shrinking reduces it to a minimal case.",
    source: `flowchart LR
  A["seeded Tape"] --> B["random actions"]
  B --> C["assertion breaks"]
  C --> D["shrink the tape"]
  D --> E["minimal reproducer plus replay token"]`,
  },
  8: {
    caption: "Model checking explores every reachable state, not a random sample.",
    source: `flowchart LR
  A["init states"] --> B["actions"]
  B --> C["step to next state"]
  C --> D["check invariant"]
  D --> E["Proved or shortest counterexample"]
  C --> B`,
  },
  9: {
    caption: "The refinement rules out invalid values, so match needs no fallback.",
    source: `flowchart LR
  A["u8 values 0 to 255"] --> B["where 1 to 12"]
  B --> C["Month"]
  C --> D["match cases 1 to 12"]
  A --> E["unused values encode None"]`,
  },
  10: {
    caption: "Derive runs Blood functions at compile time and generates the boilerplate.",
    source: `flowchart LR
  A["struct plus derive"] --> B["compile time Blood function"]
  B --> C["JSON codec"]
  B --> D["CLI parser"]
  B --> E["SoA columns"]
  B --> F["HTTP router and client"]`,
  },
  11: {
    caption: "A scope bounds active forks and joins every child before returning.",
    source: `flowchart TB
  A["scope max 2"] --> B["fork task a"]
  A --> C["fork task b"]
  A --> D["fork task c waits"]
  B --> E["join every child"]
  C --> E
  D --> E`,
  },
  12: {
    caption: "The loop bound proves each 32-byte load is in bounds, with no unsafe.",
    source: `flowchart LR
  A["pos plus 32 within length"] --> B["load 32 bytes"]
  B --> C["compare lanes"]
  C --> D["advance pos by 32"]
  D --> A
  A --> E["tail loop for the rest"]`,
  },
};

export function getDiagram(lessonId) {
  return DIAGRAMS[lessonId] || null;
}
