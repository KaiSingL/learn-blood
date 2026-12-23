export const RUST_DIFFS = [
  {
    id: "views",
    tag: "Memory",
    title: "Borrow views without lifetime annotations",
    summary:
      "Blood checks ownership and borrowing at compile time without `'a` lifetime parameters. Functions returning borrowed data write `-> view str` and the checker tracks where each view came from (its origins).",
    blood: `fn longer(x: str, y: str) -> view str {
    if x.len() >= y.len() { x } else { y }
}`,
    rust: `fn longer<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() { x } else { y }
}`,
    source: "blood-lang.org (no lifetime annotations), docs/guide/ownership.md",
  },
  {
    id: "effects",
    tag: "Effects",
    title: "Typed effects with needs and provide",
    summary:
      "Functions list external services like `std.sys.Fs` and `std.sys.Clock` in a `needs { ... }` clause. Callers or tests wire implementations with `provide { ... }`, and the compiler resolves every service call at compile time.",
    blood: `fn save_note(path: str, body: [u8]) -> u64
    needs { std.sys.Fs, std.sys.Clock } fails { std.sys.IoError } {
    let ts = std.sys.Clock.now()
    std.sys.Fs.write_atomic(path, body)?
    ts
}`,
    source: "blood-lang.org (effects), docs/guide/effects.md",
  },
  {
    id: "verify",
    tag: "Verification",
    title: "Built-in property tests and model checking",
    summary:
      "Property tests take `(seed: u64, mut random: std.Tape)` and shrink failing inputs automatically. For finite state machines, `pkg/verify` explores every reachable state and returns the shortest path to any broken invariant.",
    blood: `test "both doors must never be open together" {
    let lock = Airlock { interlock: true }
    let model = verify.spec<Airlock, State, Action>(lock)
    let report = model.try_explore(.{ name: "airlock" })
    assert report.verdict is verify.Proof.Proved { .. }
}`,
    source: "blood-lang.org (model checking, property tests), docs/guide/testing.md",
  },
  {
    id: "refinements",
    tag: "Types",
    title: "Refinement types with where",
    summary:
      "A `where` predicate limits which values a type accepts. Out-of-range literals fail to compile, `match` needs no fallback arm for excluded values, `Option<Month>` fits in one byte, and `.check` validates runtime values.",
    blood: `type Month = u8 where self >= 1 && self <= 12

fn check_month(n: u8) -> Option<Month> {
    Month.check(n)
}`,
    source: "blood-lang.org (refinement types), blood-lang.org/refinements.blood.txt",
  },
  {
    id: "zero-unsafe",
    tag: "Safety",
    title: "Zero unsafe for SIMD byte scanning",
    summary:
      "Safe Blood code loads 32 bytes at once with `std.simd.u8x32.load(data, pos)`. The loop bound `while pos + 32 <= data.len()` lets the compiler remove the extra bounds check in release builds, avoiding raw-pointer `unsafe` blocks.",
    blood: `fn has_byte(data: [u8], b: u8) -> bool {
    let needle = std.simd.u8x32.splat(b)
    let pos: u64 = 0
    while pos + 32 <= data.len() {
        let block = std.simd.u8x32.load(data, pos)
        if (block == needle).any() { return true }
        pos += 32
    }
    data[pos..].any { byte => byte == b }
}`,
    source: "blood-lang.org (zero unsafe), blood-lang.org/examples.blood.txt",
  },
  {
    id: "incremental",
    tag: "Compiler",
    title: "Fine-grained incremental compilation",
    summary:
      "When only a function body changes, Blood reuses type checks for callers and reruns only affected tests. When a signature changes, Blood rechecks direct callers and reruns affected tests. On Blood's own 3.6 million lines, checking a one-line compiler body change took about 0.2 seconds.",
    blood: `// Edit only the body of price(qty):
// type checks for subtotal, price_tag, with_tax, shipping, receipt are reused;
// only tests that reach price rerun.
fn price(qty: u64) -> u64 {
    if qty >= 10 { 18 } else { 25 }
}`,
    source: "blood-lang.org (incremental compilation), README.md",
  },
  {
    id: "no-gc",
    tag: "Runtime",
    title: "No garbage collector and no hidden reference counts",
    summary:
      "Memory is freed deterministically with single ownership and explicit `.clone()`. A `str` is 24 bytes with up to 23 bytes stored inline on the stack. Only explicit sharing types (`Shared`, `Channel`, `Sink`) use atomic reference counts.",
    blood: `// Read params borrow; mut edits in place; move transfers ownership.
for x in xs { }       // borrow
for x in mut xs { }   // edit in place
for x in move xs { }  // consume Vec`,
    source: "docs/guide/ownership.md, docs/blood-defaults.md, docs/guide/language.md",
  },
];

export const OVERVIEW_BULLETS = [
  {
    label: "Views, no lifetimes",
    text: "Write `-> view str` instead of `<'a> -> &'a str`. The checker tracks origins without lifetime syntax.",
  },
  {
    label: "Typed effects",
    text: "Functions declare `needs { std.sys.Fs, std.sys.Clock }`. Tests swap them with `provide { std.sys.MemFs, std.sys.Clock.Fixed }`.",
  },
  {
    label: "Built-in verification",
    text: "Seeded property tests shrink failures via `std.Tape`, and `pkg/verify` model-checks finite state spaces.",
  },
  {
    label: "Refinement types",
    text: "`type Month = u8 where self >= 1 && self <= 12` rejects bad literals at compile time and validates runtime values with `.check`.",
  },
  {
    label: "Zero unsafe SIMD & no GC",
    text: "No garbage collector, no hidden RC, and safe 32-byte SIMD loads where the loop condition proves bounds.",
  },
];
