export const LESSONS = [
  {
    id: 1,
    title: "Hello, Blood",
    tagline: "Read the signature first: namespace, pub fn main, needs, fails, and printing without imports.",
    source: "docs/blood-style.md, docs/guide/language.md, blood-lang.org/orbit.blood.txt",
    hero: `namespace hello
pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("hello, world\\n")?
}`,
    sections: [
      {
        heading: "Namespaces and dot paths, no imports",
        body: "Every `.blood` file belongs to one package, and `namespace a.b` applies until the next `namespace` or the end of the file. Blood has no import statements: write full dot paths like `std.sys.Stdio.write_out`, never `::`. Only `@prelude` names (`Vec`, `Option`, `Result`, `Map`, `Eq`) work bare.",
        code: `namespace hello
pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("hello, world\\n")?
}`,
      },
      {
        heading: "Semicolons, comments, and final expressions",
        body: "Omit trailing semicolons; Blood uses newlines to separate statements. Comments use `//` and `///` only (there is no `/* */` block comment syntax). The last expression in a block is its return value, and `if` is an expression.",
        code: `fn describe(o: Orbit) -> str {
    let noun = if o.moons == 1 { "moon" } else { "moons" }
    let state = if o.rings { "on" } else { "off" }
    "\${o.moons} $noun, rings $state"
}`,
      },
      {
        heading: "String interpolation with $ and ${...}",
        body: "Inside double quotes, `$name` interpolates a local binding and `${expr}` interpolates any field access or expression whose type implements `Show`. Write `$$` for a literal dollar sign and `r#\"...\"#` for raw strings. Use `s.push(t)` to append rather than `+`.",
        code: `test "greets" { assert greet("blood") == "hello, blood" }`,
      },
      {
        heading: "Running Blood locally",
        body: "This site has no in-browser Blood compiler, so reference code blocks are read-only with a Copy button. The Exercise step editor is only a local draft: it never compiles or grades your code. To compile and run examples on macOS or Linux, create a project with `blood new hello` and run `blood check`, `blood test`, and `blood run` inside the project directory.",
        code: `// Run in a terminal inside a Blood project:
// blood new hello && cd hello
// blood check && blood test && blood run`,
      },
    ],
    quiz: [
      {
        q: "How do you call a function from another module in Blood?",
        choices: [
          "Import it at the top with `use std::sys::Stdio`",
          "Write its full dot path like `std.sys.Stdio.write_out` with no import",
          "Prefix it with `::` as `::std::sys::Stdio::write_out`",
        ],
        answer: 1,
        why: "Blood has no imports and uses dot paths everywhere, never `::`. Only `@prelude` names are bare.",
      },
      {
        q: "What does `\"$user.name\"` interpolate in a Blood string?",
        choices: [
          "The field `user.name`",
          "The value `user` followed by the literal text `.name`",
          "A compile error unless wrapped in `r#\"...\"#`",
        ],
        answer: 1,
        why: "From `docs/guide/language.md`: `\"$user.name\"` interpolates `user` and then literal `.name`. Use `\"${user.name}\"` for field access.",
      },
    ],
    checklist: [
      "Files declare `namespace a.b` and omit trailing `;`.",
      "There are no imports; write dot paths (`std.sys.Stdio`) and never `::`.",
      "Only `//` and `///` comments exist; `/* */` is a syntax error.",
      "String interpolation uses `$name` for locals and `${expr}` for expressions.",
      "The final expression in a block is its value.",
    ],
  },
  {
    id: 2,
    title: "Values, types, mutability",
    tagline: "Scalar types, numeric suffixes, mutable let bindings, loops, and explicit conversions.",
    source: "docs/guide/language.md, docs/guide/style.md, docs/guide/traps.md, blood-lang.org",
    hero: `let names: Vec<str> = []
for entry in entries {
    if entry.ok {
        names.push(entry.name.clone())
    }
}`,
    sections: [
      {
        heading: "Built-in types and numeric suffixes",
        body: "Scalar types are `u8`..`u64`, `i8`..`i64`, `f32`, `f64`, `bool`, and UTF-8 `str`, plus slices `[T]`, fixed arrays `[T; N]`, `Vec<T>`, `Option<T>`, `Box<T>`, and tuples `(A, B)` indexed with `.0` and `.1`. Omit binder types and suffixes when context fixes them; add an annotation (`let pos: u64 = 0`) or suffix (`1u8`, `8u64`) when ambiguous, otherwise the compiler raises `untyped_literal`.",
        code: `let bit = 1u8 << (i % 8u64).to_u8()
let pos: u64 = 0`,
      },
      {
        heading: "let is already mutable; mut belongs on parameters",
        body: "Local bindings declared with `let` are mutable by default (until borrowed): never write `let mut`. Function parameters are read-only borrows unless marked `mut` or `move`, and callers repeat `mut` at the call site. Arithmetic (`+`, `-`, `*`, unary `-`) is overflow-checked at runtime and traps on overflow unless opted into `@overflow(wrap)`.",
        code: `fn apply(mut v: Vault, action: Action) {
    match action {
        .Deposit(n) => { if !v.locked { v.balance += n.to_u64() } }
        .Withdraw(n) => {
            let n = n.to_u64()
            if v.balance >= n { v.balance -= n }
        }
        .Lock => { v.locked = true }
    }
}`,
      },
      {
        heading: "No as casts: convert explicitly",
        body: "Blood has no `as` cast operator. Convert integers with explicit methods such as `n.to_u64()`, `n.to_i64()`, or `x.to_u8()`. For collecting transformed items from a collection, list comprehensions keep any `.clone()` visible.",
        code: `let names = [entry.name.clone() for entry in entries if entry.ok]`,
      },
      {
        heading: "for loops and stateful loop",
        body: "Range loops write `0..n` or `1..=n`. Iteration mode is explicit: `for x in xs` borrows, `for x in mut xs` edits in place, and `for x in move xs` consumes a `Vec`. Stateful `loop` carries loop variables in its header and updates them with `continue(...)` or exits with `break val`.",
        code: `for i in 0..n { }     // or 1..=n
for x in xs { }       // borrow
for x in mut xs { }   // edit in place
for x in move xs { }  // consume Vec
loop (i: u64 = 0, acc: u64 = 0) {
    if i > n { break acc }
    continue(i + 1, acc + i)
}`,
      },
    ],
    quiz: [
      {
        q: "How do you declare a mutable local variable in Blood?",
        choices: [
          "`let mut count: u64 = 0`",
          "`let count: u64 = 0`",
          "`mut count: u64 = 0`",
        ],
        answer: 1,
        why: "In Blood, `let` is mutable by default (never write `let mut`). `mut` is used for mutable parameters, call-site arguments, and `for x in mut xs`.",
      },
      {
        q: "How do you convert a `u8` value `n` to `u64`?",
        choices: [
          "`n as u64`",
          "`u64(n)`",
          "`n.to_u64()`",
        ],
        answer: 2,
        why: "Blood has no `as` casts. Use explicit conversion methods like `n.to_u64()`.",
      },
    ],
    checklist: [
      "`let` is mutable by default; never write `let mut`.",
      "Annotate or suffix ambiguous numbers (`let pos: u64 = 0`, `1u8`) to avoid `untyped_literal`.",
      "Blood has no `as` casts; write `n.to_u64()` or `x.to_u8()`.",
      "`for x in xs` borrows, `mut xs` edits in place, `move xs` consumes.",
      "Integer `+`, `-`, `*` trap on overflow by default.",
    ],
  },
  {
    id: 3,
    title: "Structs, enums and match",
    tagline: "Struct literals with defaults, methods, exhaustive match, Option<T>, and is patterns.",
    source: "docs/guide/language.md, docs/guide/style.md, blood-lang.org/airlock.blood.txt",
    hero: `namespace shop.cart
pub struct Line { sku: str, qty: u64 = 1 }
@derive(Copy, Eq) pub enum Status { Open, Paid { at: u64 } }
pub fn Line.total(l: Line) -> u64 { l.qty * 3 }`,
    sections: [
      {
        heading: "Structs, defaults, and methods",
        body: "Mark exported types and fields `pub`, and hidden ones `priv`. Struct fields may carry default values like `qty: u64 = 1`, and struct update syntax `Row { n: 6, ..old }` fills the remaining fields from `old`. A function named `Type.f` whose first parameter is `Type` is a method callable with dot syntax (`line.total()`).",
        code: `namespace shop.cart
pub struct Line { sku: str, qty: u64 = 1 }
pub fn Line.total(l: Line) -> u64 { l.qty * 3 }`,
      },
      {
        heading: "Make illegal states unrepresentable with enums",
        body: "Two booleans `open` and `locked` allow a door to be open and locked at the same time. An enum with distinct variants (`Open`, `Closed`, `Locked`) prevents invalid combinations by construction.",
        code: `// Allows open and locked at once:
@derive(Copy) pub struct Door { pub open: bool, pub locked: bool }

// Only valid states exist:
@derive(Copy) pub enum Door { Open, Closed, Locked }`,
      },
      {
        heading: "Exhaustive match and Option<T>",
        body: "`match` is an expression and must cover every variant. When the enum type is known from context, write leading-dot variants like `.Some(v)` and `.None` (bare `Some(x)` is refused as an expression). Multi-field variants use braces (`.Paid { at: 42 }`); single-field variants take positional arguments.",
        code: `fn advance(door: Door, other: Door, interlock: bool) -> Option<Door> {
    match door {
        Door.Shut => if other == Door.Open { .None } else { .Some(Door.Cleared) },
        Door.Cleared => {
            if interlock && other == Door.Open { return .None }
            .Some(Door.Open)
        },
        Door.Open => .Some(Door.Shut),
    }
}`,
      },
      {
        heading: "if ... is and let ... else patterns",
        body: "For a single variant check, prefer `if x is .Some(v)` or `let .Some(d) = ... else { return .None }` over a full `match`. Join alternatives with `|` (`k is .A | .B`) and ignore extra fields with `..` (`Row { a, .. }`). Remember that `is` binds tighter than `??`.",
        code: `fn next(m: Airlock, s: State, a: Action) -> Option<State> {
    if a == Action.Inner {
        let .Some(d) = advance(s.inner, s.outer, m.interlock) else { return .None }
        return .Some(State { inner: d, outer: s.outer })
    }
    let .Some(d) = advance(s.outer, s.inner, m.interlock) else { return .None }
    .Some(State { inner: s.inner, outer: d })
}`,
      },
    ],
    quiz: [
      {
        q: "Which `Option` construction is valid in Blood when the return type is `Option<Door>`?",
        choices: [
          "`Some(Door.Open)`",
          "`.Some(Door.Open)`",
          "`Option::Some(Door::Open)`",
        ],
        answer: 1,
        why: "Blood rejects bare `Some(x)` and `::` paths. Use leading-dot `.Some(x)` when context fixes the type, or `Option.Some(x)` otherwise.",
      },
      {
        q: "How do you declare a method `total` on `struct Line`?",
        choices: [
          "`impl Line { fn total(&self) -> u64 { ... } }`",
          "`pub fn Line.total(l: Line) -> u64 { l.qty * 3 }`",
          "`fn total(this: Line) -> u64 { ... }`",
        ],
        answer: 1,
        why: "In Blood, a function named `T.f` that takes `T` as its first parameter is a method on `T`.",
      },
    ],
    checklist: [
      "Struct fields can have defaults; `T.f` taking `T` first defines a method.",
      "Prefer enums over boolean flag pairs so invalid states cannot exist.",
      "Write `.Some(x)` and `.None` (never bare `Some(x)`).",
      "`match` is exhaustive; guards (`pat if cond =>`) are read-only.",
      "Use `if x is .Some(v)` and `let .Some(v) = x else { return }` for single-case checks.",
    ],
  },
  {
    id: 4,
    title: "Views: borrowing without lifetimes",
    tagline: "One writer or many readers, origin tracking, and compile-time safety without lifetime parameters.",
    source: "blood-lang.org (no lifetime annotations), blood-lang.org/examples.blood.txt, docs/guide/ownership.md",
    hero: `fn longer(x: str, y: str) -> view str {
    if x.len() >= y.len() { x } else { y }
}`,
    sections: [
      {
        heading: "What a view is",
        body: "Blood enforces one writer or many readers with no lifetime syntax. A `view` is a read-only borrow of existing storage (`view str`, `[T]`, or a local like `let w = v[0]`). Plain `str` owns its bytes (24 bytes with up to 23 bytes inline and no hidden reference count), while `-> view str` lends bytes from its inputs.",
        code: `fn longer(x: str, y: str) -> view str {
    if x.len() >= y.len() { x } else { y }
}

test "the result borrows either input" {
    assert longer("orbit", "sun") == "orbit"
    assert longer("sun", "orbit") == "orbit"
}`,
      },
      {
        heading: "Origins replace lifetime annotations",
        body: "Instead of making you write `<'a>`, the checker tracks where each view came from (its origins). A returned view carries the origins of its source parameters, and a loan ends at the holder's last use. Returning a view of a local variable is rejected (`view_escapes`).",
        code: `// Blood: no lifetime annotations
fn longer(x: str, y: str) -> view str {
    if x.len() >= y.len() { x } else { y }
}`,
      },
      {
        heading: "Move-while-borrowed is caught at compile time",
        body: "While a view is live, the compiler blocks mutating or moving the value it borrows. Moving `name` before the last use of `best` fails to compile because `best` could dangle.",
        code: `let name = "orbit"
let best = longer(name, "sun")
let _ = move name
assert best.len() == 5
// error: cannot mutate or move \`name\` while view \`best\` borrows it`,
      },
      {
        heading: "Call-site modes and the clone ladder",
        body: "Parameters default to read borrow (`x: T`). Write `mut x: T` for an exclusive write borrow and `move x: T` to transfer ownership, repeating `mut` or `move` at call sites (dot-call receivers supply `mut` automatically). To keep an owned copy of a view or slice, call `.to_owned()` or `.clone()` explicitly: Blood never hides copies or reference counts.",
        code: `// Ownership modes at parameters and call sites:
// x: T      -> read borrow
// mut x: T  -> exclusive borrow; may write (call: f(mut x))
// move x: T -> takes ownership (call: f(move x))
// .to_owned() turns a view str into an owned str; .clone() duplicates an owner.`,
      },
    ],
    quiz: [
      {
        q: "Why does `let _ = move name` before `assert best.len() == 5` fail to compile?",
        choices: [
          "`str` cannot be moved in Blood",
          "`best` is a live `view str` whose origin includes `name`, so `name` cannot be moved until after `best`'s last use",
          "`longer` requires `mut name` at the call site",
        ],
        answer: 1,
        why: "The checker tracks that `best` may borrow `name`. A live view blocks writes or moves to its source place until the view's last use.",
      },
      {
        q: "How do you keep an owned `str` from a slice `s[a..b]` inside a `Vec<str>`?",
        choices: [
          "Push `s[a..b]` directly; Blood reference-counts slices",
          "Annotate the `Vec` with a lifetime parameter",
          "Copy explicitly with `s[a..b].clone()` (or `.to_owned()` on a `view str`)",
        ],
        answer: 2,
        why: "From `docs/guide/ownership.md`: a slice `s[a..b]` is a view with no hidden RC; to store an owned `str`, write `s[a..b].clone()`.",
      },
    ],
    checklist: [
      "`-> view str` returns a read-only borrow without lifetime syntax.",
      "The checker tracks each view's origins and ends the loan at last use.",
      "Moving or mutating a value while a view borrows it is a compile error.",
      "Call sites state `mut` and `move` explicitly; read borrow is the default.",
      "No hidden RC or CoW: `.to_owned()` owns a view and `.clone()` duplicates an owner.",
    ],
  },
  {
    id: 5,
    title: "Errors and Option",
    tagline: "Typed failures with fails { ... }, propagation with ?, defaults with ??, try/catch, and defer.",
    source: "docs/guide/effects.md, blood-lang.org/examples.blood.txt, blood-lang.org/concurrency.blood.txt",
    hero: `@derive(Copy, Show) struct TooBig { n: u64 }

fn checked(n: u64) -> u64 fails { TooBig } {
    if n > 100 { fail TooBig { n } } else { n }
}`,
    sections: [
      {
        heading: "Declaring and raising failures with fails and fail",
        body: "A function lists the error types it can raise in `fails { ... }` after the return type (and after `needs { ... }` if present). Raise a failure with `fail`. Raising an error not listed in `fails` is a compile error (`unhandled_failure`), while tests infer `fails` automatically.",
        code: `@derive(Copy, Show) struct TooBig { n: u64 }

fn checked(n: u64) -> u64 fails { TooBig } {
    if n > 100 { fail TooBig { n } } else { n }
}`,
      },
      {
        heading: "Propagate with ?, default with ??, handle with try/catch",
        body: "`?` propagates a failure to the caller (and also unwraps `Option` or `Result` inside functions returning that enum). `??` supplies a fallback value when a call fails or yields `.None`. `try { .. } catch { .. }` handles failures explicitly; cover every error type or pass the rest on with `_ => ?`.",
        code: `fn use(x: u64) -> u64 {
    let a = try { checked(x)? } catch { TooBig { .. } => 100 }
    a + (checked(x) ?? 100)
}

pub fn main() -> u8 needs { std.sys.Stdio } {
    try { let _ = checked(200)?; 0 } catch { e => { std.sys.Stdio.eprintln("app: $e"); 1 } }
}`,
      },
      {
        heading: "Turning a failure into Result<T, E>",
        body: "Writing `try expr` (or `try { .. }` without a `catch`) converts a single failure type into a `Result<T, E>` value with `.Ok` and `.Err` variants. You can inspect it with `is .Err` or match both variants.",
        code: `let saved = try save_note("/note", b"second")
assert saved is .Err

fn got(r: std.Result<Mirror, FetchError>, want: Mirror) -> bool {
    match r {
        std.Result.Ok { value } => value == want
        std.Result.Err { .. } => false
    }
}`,
      },
      {
        heading: "Structured cleanup with defer and errdefer",
        body: "`defer` runs in reverse order on fallthrough, `return`, `?`, `fail`, `break`, and `continue`. `errdefer` runs only when leaving via a failure and cannot fail itself. Place cleanup directly beside the acquire call.",
        code: `fn write_line(path: str, line: str) -> () needs { std.sys.Fs } fails { std.sys.IoError } {
    let fd: std.os.Fd = std.sys.Fs.open(path, std.sys.OpenHow.Truncate)?
    defer std.sys.Fs.close_quiet(move fd)
    std.sys.Fs.write_all(fd, line)?
}`,
      },
    ],
    quiz: [
      {
        q: "What is the right order of clauses in a Blood function signature?",
        choices: [
          "`fn f(x: T) needs { S } fails { E } -> U`",
          "`fn f(x: T) -> U needs { S } fails { E }`",
          "`fn f(x: T) fails { E } -> U needs { S }`",
        ],
        answer: 1,
        why: "From `docs/guide/effects.md`: the return type always comes first, followed by `needs { ... }` and `fails { ... }`.",
      },
      {
        q: "What does `let saved = try save_note(\"/note\", b\"second\")` produce when there is no `catch`?",
        choices: [
          "It ignores errors and returns `0`",
          "It turns the single failure type into a `Result<u64, std.sys.IoError>`",
          "It aborts the program with exit code 101",
        ],
        answer: 1,
        why: "`try f()` without `catch` converts a single failure type into a `Result<T, E>` so you can test `saved is .Err` or match `.Ok` / `.Err`.",
      },
    ],
    checklist: [
      "Signature order is `fn f(x: T) -> U needs { S } fails { E }`.",
      "`?` propagates failures (or `.None`/`.Err`); `??` provides a fallback default.",
      "`try f()` without `catch` produces a `Result<T, E>` (`.Ok` / `.Err`).",
      "`try { .. } catch { .. }` must handle every error or forward with `_ => ?`.",
      "`defer` runs LIFO on normal and error exits; `errdefer` runs on failure only.",
    ],
  },
  {
    id: 6,
    title: "Effects: needs and provide",
    tagline: "Declare external services in signatures and swap them cleanly in tests at compile time.",
    source: "blood-lang.org (effects), blood-lang.org/examples.blood.txt, README.md, docs/guide/effects.md",
    hero: `fn save_note(path: str, body: [u8]) -> u64
    needs { std.sys.Fs, std.sys.Clock } fails { std.sys.IoError } {
    let ts = std.sys.Clock.now()
    std.sys.Fs.write_atomic(path, body)?
    ts
}`,
    sections: [
      {
        heading: "needs lists the services a function uses",
        body: "Any function that reads the clock or touches the filesystem declares those services in `needs { ... }`. The signature tells every reader what side effects can happen, and the compiler resolves service calls statically with no runtime container.",
        code: `fn save_note(path: str, body: [u8]) -> u64
    needs { std.sys.Fs, std.sys.Clock } fails { std.sys.IoError } {
    let ts = std.sys.Clock.now()
    std.sys.Fs.write_atomic(path, body)?
    ts
}`,
      },
      {
        heading: "Default layers in main, explicit provide in tests",
        body: "An eligible `pub fn main()` automatically gets default host layers (like `SystemFs` and `Clock.Live`) for `std.sys` services. In tests, write `provide { ... } { ... }` to supply deterministic in-memory layers such as `std.sys.MemFs` and `std.sys.Clock.Fixed`.",
        code: `pub fn main() needs { std.sys.Fs, std.sys.Clock } fails { std.sys.IoError } {
    let _ = save_note("a.txt", b"hi")?
}

test "save a note" {
    provide { std.sys.MemFs, std.sys.Clock.Fixed } {
        assert save_note("/a.txt", b"hi")? == 0
    }
}`,
      },
      {
        heading: "Injecting faults without changing production code",
        body: "Because `save_note` depends only on `std.sys.Fs` and `std.sys.Clock`, a test can wire `std.sim.SimDisk` and `std.sys.SimFs`, schedule an I/O fault on the second write, and verify that `write_atomic` preserves the original file.",
        code: `test "a failed save keeps the original note" {
    provide {
        std.sim.SimDisk, std.sys.SimFs,
        std.sys.Clock.Fixed
    } {
        std.sys.Fs.write("/note", b"first")?
        std.sim.Disk.faults(.{ eio_at: 2, space: 0 })

        let saved = try save_note("/note", b"second")
        assert saved is .Err
        assert std.sys.Fs.read_text("/note")? == "first"
    }
}`,
      },
      {
        heading: "Testing file readers in memory",
        body: "Typed effects also control package capabilities: fetched dependencies receive no capabilities until granted in `package.blood`. For day-to-day testing, even tiny config helpers become fast, isolated, and race-free.",
        code: `fn page_size() -> u64 needs { std.sys.Fs } {
    let text = std.sys.Fs.read_text("page_size.txt") ?? ""
    std.num.parse_u64(text.trim()) ?? 25
}

test "read the page size from a file" {
    provide { std.sys.MemFs } {
        std.sys.write_text("page_size.txt", "50\\n")?
        assert page_size() == 50
    }
}`,
      },
    ],
    quiz: [
      {
        q: "What does `provide { std.sys.MemFs, std.sys.Clock.Fixed }` do in a test?",
        choices: [
          "Mocks the global OS process for the entire test binary",
          "Wires an in-memory filesystem and a fixed clock (returning 0) for calls inside that block, resolved at compile time",
          "Disables `fails { std.sys.IoError }` checks inside the block",
        ],
        answer: 1,
        why: "`provide` binds concrete layers for the enclosed scope and drops stateful layers LIFO when the block exits.",
      },
      {
        q: "Why did `save_note` not need a separate mock trait or dependency injection framework?",
        choices: [
          "Because `needs { std.sys.Fs, std.sys.Clock }` already parameterizes the function over those services",
          "Because `std.sys.Fs` always writes to memory during `blood test`",
          "Because `pub fn main()` overrides all tests automatically",
        ],
        answer: 0,
        why: "Typed effects in `needs { ... }` make services explicit in the type signature so `provide` can swap `SystemFs` for `MemFs` or `SimFs` directly.",
      },
    ],
    checklist: [
      "`needs { ... }` lists the services a function calls.",
      "The compiler resolves service calls statically at compile time.",
      "Eligible `pub fn main()` receives `std.sys` default layers automatically.",
      "Tests wire `MemFs`, `Clock.Fixed`, or `SimDisk`/`SimFs` via `provide { ... } { ... }`.",
      "External packages get no capabilities unless granted in `package.blood`.",
    ],
  },
  {
    id: 7,
    title: "Testing: property tests and shrinking",
    tagline: "Generate random inputs from a seeded std.Tape and shrink failing cases to minimal reproducers.",
    source: "blood-lang.org (property tests), blood-lang.org/shrinking.blood.txt, README.md, docs/guide/testing.md",
    hero: `test "a locked balance never decreases" (seed: u64, mut random: std.Tape) {
    let v = Vault { balance: 0, locked: false }
    for _ in 0..random.pick(10) {
        let before = v
        apply(mut v, random.draw<Action>())
        if !before.locked { continue }
        assert v.balance >= before.balance
    }
}`,
    sections: [
      {
        heading: "Deriving generators and writing a property test",
        body: "Adding `(seed: u64, mut random: std.Tape)` to a `test` turns it into a property test. By default, `blood test` runs seeds `0..7` (widen with `--seeds` or `--fuzz`). Derive `std.Draw` on an enum or struct so `random.draw<Action>()` generates random actions from the tape.",
        code: `@derive(Copy, std.Draw)
enum Action { Deposit(u8), Withdraw(u8), Lock }

@derive(Copy)
struct Vault { balance: u64, locked: bool }

fn apply(mut v: Vault, action: Action) {
    match action {
        .Deposit(n) => { if !v.locked { v.balance += n.to_u64() } }
        .Withdraw(n) => {
            let n = n.to_u64()
            if v.balance >= n { v.balance -= n }
        }
        .Lock => { v.locked = true }
    }
}`,
      },
      {
        heading: "How the vault bug triggers",
        body: "In `apply`, `.Deposit` checks `!v.locked`, but `.Withdraw` forgot the lock check. The property test runs up to 10 random actions per trial and asserts that once `before.locked` is true, `v.balance` never drops.",
        code: `test "a locked balance never decreases" (seed: u64, mut random: std.Tape) {
    let v = Vault { balance: 0, locked: false }
    for _ in 0..random.pick(10) {
        let before = v
        apply(mut v, random.draw<Action>())
        if !before.locked { continue }
        assert v.balance >= before.balance
    }
}`,
      },
      {
        heading: "Shrinking to a minimal reproducer",
        body: "When a property test fails on a random input, the VM runner shrinks the `std.Tape` to search for a smaller input that still breaks the assertion, and prints a `--replay` token (`bt1_...`). In this pagination bug from the Blood README, seed 0 shrinks a failing input of 535 rows all the way down to 1 row (`assertion_failed: 0 < 1`).",
        code: `fn page_count(rows: u64) -> u64 { rows / 25 }

test "all rows fit on the pages" (seed: u64, mut random: std.Tape) {
    let rows = random.pick(1000)
    assert page_count(rows) * 25 >= rows
}`,
      },
      {
        heading: "Explicit trial counts with verify.property",
        body: "When you want a fixed seed and trial count right inside a plain test, `pkg/verify` provides `verify.property(seed:, trials:) { mut t => ... }`. The tape supports `t.draw<T>()`, `pick(n)`, `uint_span(lo, hi)`, and `vec(max, elem)`.",
        code: `test "zigzag" {
    verify.property(seed: 494, trials: 200) { mut t =>
        let bits = t.draw<u64>()
        zigzag_decode(zigzag_encode(bits)) == bits
    }
}`,
      },
    ],
    quiz: [
      {
        q: "What does `mut random: std.Tape` enable when a seeded property test fails?",
        choices: [
          "It automatically patches the buggy function",
          "It lets the VM runner shrink the failing random choices to a smaller input that still fails",
          "It skips assertions after the first failure",
        ],
        answer: 1,
        why: "With `mut random: std.Tape`, the VM test runner shrinks failing traces to minimal counterexamples and gives you a replay token.",
      },
      {
        q: "In `page_count(rows) = rows / 25`, what minimal input does shrinking find?",
        choices: [
          "`rows = 0`",
          "`rows = 1` (since `page_count(1) * 25 == 0 < 1`)",
          "`rows = 25`",
        ],
        answer: 1,
        why: "For `rows = 0`, `0 >= 0` holds. For `rows = 1`, `1 / 25 * 25 == 0 < 1`, which is the smallest failing input.",
      },
    ],
    checklist: [
      "Add `(seed: u64, mut random: std.Tape)` to write a shrinking property test.",
      "Derive `std.Draw` so `random.draw<T>()` generates structured values.",
      "Shrinking reduces noisy random failures to minimal reproducing cases.",
      "Use `--replay TOKEN` or `--seed S` with `blood test` to reproduce a failure.",
      "`verify.property(seed:, trials:)` runs fixed-budget property checks inside regular tests.",
    ],
  },
  {
    id: 8,
    title: "Verification: model checking",
    tagline: "Explore every reachable state of a finite model and prove invariants or get the shortest counterexample.",
    source: "blood-lang.org (model checking), blood-lang.org/airlock.blood.txt, docs/guide/testing.md",
    hero: `test "both doors must never be open together" {
    let lock = Airlock { interlock: true }
    let model = verify.spec<Airlock, State, Action>(lock)
    let report = model.try_explore(.{ name: "airlock" })
    assert report.verdict is verify.Proof.Proved { .. }
}`,
    sections: [
      {
        heading: "Model checking vs random testing",
        body: "Property tests sample random executions. Model checking in `pkg/verify` explores every reachable state of a finite model. If an invariant breaks, the checker returns the shortest sequence of actions from the initial state to the violation.",
        code: `@derive(Copy, Eq, Ord, Hash)
enum Door { Shut, Cleared, Open }

@derive(Copy, Eq, Ord, Hash)
struct State { inner: Door, outer: Door }

@derive(Copy, Eq, Ord, Hash)
enum Action { Inner, Outer }

@derive(Copy)
struct Airlock { interlock: bool }`,
      },
      {
        heading: "Defining state transitions",
        body: "Each door progresses `Shut -> Cleared -> Open -> Shut`. When `interlock` is `false`, both doors can be cleared first and then opened one after the other. Setting `interlock: true` blocks opening a cleared door whenever the other door is already open.",
        code: `fn advance(door: Door, other: Door, interlock: bool) -> Option<Door> {
    match door {
        Door.Shut => if other == Door.Open { .None } else { .Some(Door.Cleared) },
        Door.Cleared => {
            if interlock && other == Door.Open { return .None }
            .Some(Door.Open)
        },
        Door.Open => .Some(Door.Shut),
    }
}`,
      },
      {
        heading: "Implementing verify.Model<State, Action>",
        body: "A model implements four methods: `init` pushes starting states, `actions` lists enabled actions for a state, `step` computes the next state, and `check` records any broken invariant into `broken`.",
        code: `impl verify.Model<State, Action> for Airlock {
    fn init(_m: Self, mut out: Vec<State>) {
        out.push(State { inner: .Shut, outer: .Shut })
    }
    fn actions(m: Self, s: State, mut out: Vec<Action>) {
        if next(m, s, .Inner) is .Some(_) { out.push(Action.Inner) }
        if next(m, s, .Outer) is .Some(_) { out.push(Action.Outer) }
    }
    fn step(m: Self, s: State, a: Action) -> Option<State> { next(m, s, a) }
    fn check(_m: Self, s: State, mut broken: Vec<verify.FailureId>) {
        if s.inner == Door.Open && s.outer == Door.Open {
            broken.push(verify.FailureId.invariant("airlock", verify.FailureKind.Custom("both open")))
        }
    }
}`,
      },
      {
        heading: "Exploring the model and checking the Proof verdict",
        body: "Bind the model with `verify.spec<Airlock, State, Action>(lock)` and call `model.try_explore(...)`. A `Proof<A>` verdict is one of `.Proved`, `.Bounded`, `.Sampled`, `.Violated`, or `.Unknown`. With `interlock: true`, `report.verdict` matches `verify.Proof.Proved { .. }`.",
        code: `test "both doors must never be open together" {
    let lock = Airlock { interlock: true }
    let model = verify.spec<Airlock, State, Action>(lock)
    let report = model.try_explore(.{ name: "airlock" })
    assert report.verdict is verify.Proof.Proved { .. }
}`,
      },
    ],
    quiz: [
      {
        q: "What happens when `interlock` is `false` in the `Airlock` model?",
        choices: [
          "The model fails to compile",
          "The checker explores reachable states and reports the shortest sequence of actions that leaves both doors open",
          "`try_explore` returns `.Proved` because doors start shut",
        ],
        answer: 1,
        why: "Both doors can enter `.Cleared` while the other is shut, then open sequentially. `check` pushes the `both open` invariant failure and the checker reports the shortest path.",
      },
      {
        q: "Which four methods define `verify.Model<State, Action>`?",
        choices: [
          "`start`, `step`, `shrink`, `replay`",
          "`init`, `actions`, `step`, `check`",
          "`new`, `next`, `assert`, `done`",
        ],
        answer: 1,
        why: "`verify.Model<S, A>` requires `init`, `actions`, `step`, and `check`.",
      },
    ],
    checklist: [
      "`pkg/verify` exhaustively explores reachable states of a finite `verify.Model<S, A>`.",
      "Model types (`State`, `Action`) derive `Copy, Eq, Ord, Hash` for state deduplication.",
      "`verify.spec<M, S, A>(model)` creates the spec driver for `explore` / `try_explore`.",
      "`Proof<A>` verdicts are `.Proved`, `.Bounded`, `.Sampled`, `.Violated`, and `.Unknown`.",
      "When an invariant fails, the checker produces the shortest counterexample path.",
    ],
  },
  {
    id: 9,
    title: "Refinement types",
    tagline: "Constrain values in the type with where: reject bad literals at compile time and check runtime input with .check.",
    source: "blood-lang.org (refinement types), blood-lang.org/refinements.blood.txt, docs/guide/language.md",
    hero: `type Month = u8 where self >= 1 && self <= 12

fn quarter(m: Month) -> str {
    match m {
        1 | 2 | 3 => "Q1"
        4 | 5 | 6 => "Q2"
        7 | 8 | 9 => "Q3"
        10 | 11 | 12 => "Q4"
    }
}`,
    sections: [
      {
        heading: "Constraining a type with where",
        body: "`type Month = u8 where self >= 1 && self <= 12` restricts the values a `Month` can hold. Because the type rules out 0 and 13..255, `match m` in `quarter` is exhaustive with only cases 1 through 12 and needs no fallback arm. Standard examples include `type Percent = u64 where self <= 100` and `type std.text.Ascii = u8 where self < 128`.",
        code: `type Month = u8 where self >= 1 && self <= 12

fn quarter(m: Month) -> str {
    match m {
        1 | 2 | 3 => "Q1"
        4 | 5 | 6 => "Q2"
        7 | 8 | 9 => "Q3"
        10 | 11 | 12 => "Q4"
    }
}`,
      },
      {
        heading: "Compile-time rejection of bad literals",
        body: "Calling `quarter(13)` or `quarter(0)` does not compile because the compiler checks literal arguments against the `where` predicate. Valid literals like `quarter(1)` through `quarter(12)` pass directly without wrapping boilerplate.",
        code: `// quarter(13)  -> does not compile
test "months map to quarters without a fallback arm" {
    assert quarter(1) == "Q1"
    assert quarter(6) == "Q2"
    assert quarter(9) == "Q3"
    assert quarter(12) == "Q4"
}`,
      },
      {
        heading: "Validating runtime values with guards or .check",
        body: "For values only known at runtime, narrow a `u8` with an `if` guard (`if n >= 1 && n <= 12`) or call `Month.check(n)` to get an `Option<Month>`. Violating a refinement predicate without checking traps at runtime.",
        code: `pub fn quarter_of(n: u8) -> Option<str> {
    if n >= 1 && n <= 12 {
        .Some(quarter(n))
    } else {
        .None
    }
}

fn check_month(n: u8) -> Option<Month> {
    Month.check(n)
}`,
      },
      {
        heading: "Niche layout: Option<Month> fits in one byte",
        body: "Because `Month` uses only values 1..12 out of 0..255, the compiler reuses an unused byte value for `.None`. `std.mem.size_of<Option<Month>>()` is 1 byte, compared to 2 bytes for `Option<u8>`.",
        code: `test "Option<Month> fits in one byte" {
    assert std.mem.size_of<u8>() == 1
    assert std.mem.size_of<Month>() == 1
    assert std.mem.size_of<Option<Month>>() == 1
    assert std.mem.size_of<Option<u8>>() == 2
    assert check_month(0) is .None
    assert check_month(1) is .Some(_)
    assert check_month(13) is .None
}`,
      },
    ],
    quiz: [
      {
        q: "What happens if you write `quarter(13)` where `quarter` takes `m: Month`?",
        choices: [
          "It compiles and returns `\"Q4\"`",
          "It does not compile because 13 violates `self >= 1 && self <= 12`",
          "It returns `.None` automatically",
        ],
        answer: 1,
        why: "The compiler rejects literals outside the `where` predicate at compile time.",
      },
      {
        q: "Why is `std.mem.size_of<Option<Month>>()` equal to 1 byte while `Option<u8>` is 2 bytes?",
        choices: [
          "`Month` is stored as a 4-bit integer",
          "`Month` leaves unused values in `u8` (like 0 and 13..255) that represent `.None`",
          "`Option` always uses 1 byte for type aliases",
        ],
        answer: 1,
        why: "The refinement range `1..=12` leaves unused bit patterns in `u8`, giving `Option<Month>` a niche so it fits in 1 byte.",
      },
    ],
    checklist: [
      "`type T = Base where predicate` constrains valid values of `T`.",
      "Out-of-range literals are rejected at compile time.",
      "`match` over a refined type omits impossible fallback arms.",
      "Validate runtime values with an `if` guard or `Month.check(n) -> Option<Month>`.",
      "Unused values in the refined range let `Option<Month>` fit in 1 byte.",
    ],
  },
  {
    id: 10,
    title: "@derive metaprogramming",
    tagline: "Call Blood functions at compile time to generate JSON codecs, CLI parsers, SoA columns, and HTTP APIs.",
    source: "blood-lang.org (metaprogramming), blood-lang.org/derive-*.blood.txt",
    hero: `@derive(std.Json)
struct Observation {
    @std.Json(rename: "target")
    name: str,
    @std.Json(omit_empty: true)
    crater: Option<str>,
}`,
    sections: [
      {
        heading: "JSON serialization with @derive(std.Json)",
        body: "`@derive` invokes a Blood function at compile time to generate code from a type definition. With `@derive(std.Json)`, field attributes control renaming (`rename: \"target\"`) and omitting empty optional fields (`omit_empty: true`), generating both `std.json.encode` and `std.json.decode`.",
        code: `@derive(std.Json)
struct Observation {
    @std.Json(rename: "target")
    name: str,
    @std.Json(omit_empty: true)
    crater: Option<str>,
}

test "a missing crater is absent from the encoded observation" {
    let o = Observation { name: "Mimas", crater: .None }
    assert std.json.encode(o) == r#"{"target":"Mimas"}"#
    let tagged = Observation { name: "Mimas", crater: .Some("Herschel") }
    let again = std.json.decode<Observation>(std.json.encode(tagged))?
    assert again.crater == .Some("Herschel")
}`,
      },
      {
        heading: "CLI flag parsing with @derive(cli.Command)",
        body: "Annotate a struct with `@derive(Copy, cli.Command)` and optional short flag names like `@cli.Command(short: \"n\")`. Field defaults become flag defaults, and `cli.parse<Orbit>(args)` handles short flags, long flags, and usage errors.",
        code: `@derive(Copy, cli.Command)
struct Orbit {
    @cli.Command(short: "n")
    moons: u64 = 1,
    @cli.Command(short: "r")
    rings: bool = false,
}

fn options(args: Vec<str>) -> Orbit fails { cli.Usage } {
    cli.parse<Orbit>(args)?
}

test "the generated parser accepts short, long, and omitted options" {
    let saturn = options(["-n", "3", "--rings"])?
    assert saturn.rings && saturn.moons == 3
}`,
      },
      {
        heading: "Columnar layouts with @derive(std.SoA)",
        body: "`@derive(Copy, std.SoA)` generates a Structure-of-Arrays container `Star.SoA` that stores `x` and `y` in separate contiguous columns instead of interleaved structs while preserving row order on `.push(row)`.",
        code: `@derive(Copy, std.SoA)
struct Star { x: u8, y: u8 }

fn pack(rows: [Star]) -> Star.SoA {
    let stars = Star.SoA.new()
    for row in rows {
        stars.push(row)
    }
    stars
}`,
      },
      {
        heading: "HTTP routes and URLs with @derive(http.Api)",
        body: "On a `service`, `@derive(http.Api)` generates routing, client code, and typed URL builders from `@http.get(path: ...)` annotations. Path parameters are percent-encoded so a chart name stays in a single path segment.",
        code: `@derive(http.Api)
pub service Sky {
    @http.get(path: "/charts/{name}")
    fn chart(name: str) -> str
}

fn link(name: str) -> str {
    let url = Sky.Url {}
    url.chart(name)
}

test "a chart name stays in one path segment" {
    assert link("Ursa Major") == "/charts/Ursa%20Major"
}`,
      },
    ],
    quiz: [
      {
        q: "When does `@derive(...)` run in Blood?",
        choices: [
          "At runtime via reflection on the first call",
          "At compile time, calling a Blood function to generate code",
          "As an external preprocessor step before `blood check`",
        ],
        answer: 1,
        why: "From `blood-lang.org`: `@derive` calls a Blood function to generate code at compile time.",
      },
      {
        q: "What container type does `@derive(Copy, std.SoA)` generate for `struct Star { x: u8, y: u8 }`?",
        choices: [
          "`Vec<Star>`",
          "`Star.SoA`, with separate `stars.x` and `stars.y` columns",
          "`SoA<Star>` with a runtime reflection table",
        ],
        answer: 1,
        why: "`@derive(Copy, std.SoA)` generates the companion type `Star.SoA` storing each field in its own column.",
      },
    ],
    checklist: [
      "`@derive(...)` runs Blood functions at compile time to generate code.",
      "`@derive(std.Json)` supports field attributes like `rename` and `omit_empty`.",
      "`@derive(Copy, cli.Command)` turns struct fields and defaults into CLI flags.",
      "`@derive(Copy, std.SoA)` creates a columnar `Type.SoA` container.",
      "`@derive(http.Api)` generates routers, clients, and URL builders from one `service`.",
    ],
  },
  {
    id: 11,
    title: "Concurrency: scope, fork, race, cancellation",
    tagline: "Structured tasks with all, race, race_ok, bounded scope, and deterministic fiber testing.",
    source: "blood-lang.org (concurrency), blood-lang.org/concurrency.blood.txt, docs/guide/concurrency.md, README.md",
    hero: `scope(max_concurrency = 2) {
    let a = fork { fetch(.East)? }
    let b = fork { fetch(.Eu)? }
    let c = fork { fetch(.West)? }
    let d = fork { fetch(.Asia)? }
    (a.join(), b.join(), c.join(), d.join())
}`,
    sections: [
      {
        heading: "all, race, and race_ok",
        body: "Task code declares `needs { std.tasks.Tasks }`. `all { ... }` runs branches concurrently and fails if any branch fails, cancelling and joining its siblings. `race { ... }` takes the first result (value or failure) and cancels the rest. `race_ok { ... }` waits for the first success and ignores earlier errors until one succeeds or all fail.",
        code: `let (a, b, c, d) = all {
    fetch(.East)?,
    fetch(.Eu)?,
    fetch(.West)?,
    fetch(.Asia)?,
}

let hit = race_ok {
    fetch(.East)?,
    fetch(.Eu)?,
    fetch(.West)?,
    fetch(.Asia)?,
}`,
      },
      {
        heading: "Bounded concurrency with scope and fork",
        body: "`scope(max_concurrency = 2)` bounds how many forked tasks run at once and waits for every child to finish before returning. Each `fork { ... }` returns a linear `Task<T, E>` that you consume with `.join()`, `.join_ok()`, or `.cancel()`.",
        code: `fn fetch_bounded() -> (
    std.Result<Mirror, FetchError>,
    std.Result<Mirror, FetchError>,
    std.Result<Mirror, FetchError>,
    std.Result<Mirror, FetchError>,
) needs { std.tasks.Tasks, Network, Trace } {
    scope(max_concurrency = 2) {
        let a = fork { fetch(.East)? }
        let b = fork { fetch(.Eu)? }
        let c = fork { fetch(.West)? }
        let d = fork { fetch(.Asia)? }
        (a.join(), b.join(), c.join(), d.join())
    }
}`,
      },
      {
        heading: "Cancellation waits for cleanup",
        body: "A scope never returns while cancelled tasks are still unwinding. Blocking waits like `std.tasks.sleep` fail with `std.tasks.Cancelled`, and `defer` blocks run to completion before the enclosing `all`, `race`, or `scope` returns.",
        code: `fn fetch(m: Mirror) -> Mirror
    needs { std.tasks.Tasks, Network, Trace } fails { FetchError } {
    Trace.started(m)
    defer {
        std.tasks.fiber_sleep(close_ms(m) * 1_000_000u64)
        Trace.closed(m)
    }
    let r = Network.reply(m)
    try { std.tasks.sleep(std.time.millis(r.ms))? }
    catch {
        std.tasks.Cancelled {} => {
            Trace.cancelled(m)
            fail FetchError.Cancelled
        }
    }
    if r.down { fail FetchError.Down(m) }
    m
}`,
      },
      {
        heading: "Deterministic fiber tests and synchronization primitives",
        body: "Production code provides `std.tasks.PoolTasks` (OS threads; inline single-threaded on `wasm32`). Tests can provide `std.tasks.Tasks.Deterministic` for deterministic fibers and virtual time. For shared state and CPU parallelism, `std.tasks` and `std.sync` offer `with_timeout`, `par_map`, `Atomic<T>`, `Mutex<T>`, `Shared<T>`, and `Channel<T>`.",
        code: `test "the faster replica responds first" {
    provide { std.tasks.Tasks.Deterministic } {
        let source = race {
            { std.tasks.sleep(std.time.millis(40))?; "primary" },
            { std.tasks.sleep(std.time.millis(10))?; "replica" },
        }
        assert source == "replica"
    }
}`,
      },
    ],
    quiz: [
      {
        q: "How does `race_ok` differ from `race` when the fastest branch fails?",
        choices: [
          "`race_ok` cancels the remaining branches immediately on failure",
          "`race_ok` ignores the failure and waits for the first branch that succeeds",
          "`race_ok` retries the failed branch until it passes",
        ],
        answer: 1,
        why: "`race` returns the first value or typed failure and cancels siblings. `race_ok` ignores failures until a branch succeeds (or all fail).",
      },
      {
        q: "When does an enclosing `race` or `scope` return after cancelling losing tasks?",
        choices: [
          "Immediately, letting cancelled tasks finish in the background",
          "Only after every cancelled task has finished unwinding and running its `defer` cleanup",
          "Only if `with_timeout` is attached",
        ],
        answer: 1,
        why: "Structured concurrency in Blood waits for every child task and its `defer` cleanup to finish before returning.",
      },
    ],
    checklist: [
      "Task code declares `needs { std.tasks.Tasks }`.",
      "`all` cancels siblings on failure; `race` takes first result; `race_ok` takes first success.",
      "`scope(max_concurrency = N)` bounds active `fork` tasks and joins every child before returning.",
      "Cancellation wakes `sleep`, channels, and `CancelToken.wait`, and waits for `defer` cleanup.",
      "Swap `PoolTasks` for `Tasks.Deterministic` in tests to run concurrency deterministically.",
    ],
  },
  {
    id: 12,
    title: "Zero unsafe, native UI, and WebAssembly",
    tagline: "Bounds-proved 32-byte SIMD without unsafe, cross-platform pkg/ui apps, and WebAssembly builds.",
    source: "blood-lang.org (zero unsafe, native ui, WebAssembly), docs/guide/ui.md, docs/targets.md",
    hero: `fn has_byte(data: [u8], b: u8) -> bool {
    let needle = std.simd.u8x32.splat(b)
    let pos: u64 = 0
    while pos + 32 <= data.len() {
        let block = std.simd.u8x32.load(data, pos)
        if (block == needle).any() { return true }
        pos += 32
    }
    data[pos..].any { byte => byte == b }
}`,
    sections: [
      {
        heading: "Safe 32-byte SIMD with zero unsafe",
        body: "`std.simd.u8x32.splat(b)` broadcasts one byte across 32 lanes, and `std.simd.u8x32.load(data, pos)` loads 32 bytes safely. Because `while pos + 32 <= data.len()` proves the load stays in bounds, release builds remove the extra bounds check inside the loop.",
        code: `fn has_byte(data: [u8], b: u8) -> bool {
    let needle = std.simd.u8x32.splat(b)
    let pos: u64 = 0
    while pos + 32 <= data.len() {
        let block = std.simd.u8x32.load(data, pos)
        if (block == needle).any() { return true }
        pos += 32
    }
    data[pos..].any { byte => byte == b }
}`,
      },
      {
        heading: "The compiled x86-64 loop",
        body: "Blood compiles `has_byte` to this tight AVX2 loop on x86-64, checking length once per 32 bytes (`cmp rcx, rbx`) with no extra bounds check before `vpcmpeqb`.",
        lang: "asm",
        code: `loop:
    mov       rdx, rcx
    add       rcx, 32
    cmp       rcx, rbx        ; loop condition
    ja        tail
    vpcmpeqb  ymm1, ymm0, [rdi+rdx] ; 32 bytes
    vpmovmskb edx, ymm1
    test      edx, edx
    je        loop`,
      },
      {
        heading: "Native UI with pkg/ui",
        body: "Blood ships `pkg/ui` for building apps where the same code runs on macOS, Linux, and in the browser (plus `pkg/tui` for terminal UIs). An app pairs a `draw(state, mut v)` view builder with an `on(mut state, move msg, mut cmds)` message handler, launched inside `provide { ui.WindowHost }`.",
        code: `@derive(Copy, Eq) pub enum Msg { Flip }
@derive(Copy) pub struct Prefs { checked: bool = false }
fn draw(s: Prefs, mut v: ui.View<Msg>) {
    v.col("s", ui.Box { gap: 8.0 }) { mut v => ui.kit.switch(mut v, "s", "On", s.checked, Msg.Flip, .Dark) }
}
fn on(mut s: Prefs, move msg: Msg, mut _cmds: ui.Cmds<Msg>) { match move msg { Msg.Flip => s.checked = !s.checked } }
pub fn main() -> u8 { provide { ui.WindowHost } { ui.app.run("Prefs", 320.0, 200.0, Prefs {}, draw, on) } }`,
      },
      {
        heading: "Compiling to WebAssembly",
        body: "Blood compiles to WebAssembly (`--target wasm32-unknown`, needing `wasm-ld`), so compute kernels and `ui.web` apps run directly in a browser. The fluid simulation on `blood-lang.org` runs Blood slices in WebAssembly and renders with WebGL2.",
        code: `fn move_fluid(
    mut drops: [Particle],
    hand: Hand, time: f32, dt: f32,
) {
    let radius = reach(drops.len())
    let n = SPRAY
    share_momentum(mut drops[..n], radius)
    share_momentum(mut drops[n..], radius)
    orbit(mut drops[..n], time)
    drift(mut drops, hand, time, dt)
}`,
      },
    ],
    quiz: [
      {
        q: "How does `has_byte` avoid an inner bounds check on `std.simd.u8x32.load(data, pos)` without `unsafe`?",
        choices: [
          "By passing `--no-bounds-checks` globally",
          "The loop condition `while pos + 32 <= data.len()` proves to the compiler that the 32-byte load stays in bounds",
          "By converting `data` to a raw pointer first",
        ],
        answer: 1,
        why: "The length check in the `while` condition lets the compiler remove the redundant bounds check in release builds.",
      },
      {
        q: "Which two callbacks drive a `pkg/ui` application passed to `ui.app.run`?",
        choices: [
          "`render` and `tick`",
          "`draw(state, mut v)` and `on(mut state, move msg, mut cmds)`",
          "`mount` and `patch`",
        ],
        answer: 1,
        why: "From `docs/guide/ui.md`: `ui.app.run` takes `draw: (S, mut ui.View<Msg>) -> ()` and `on: (mut S, move Msg, mut ui.Cmds<Msg>) -> ()`.",
      },
    ],
    checklist: [
      "`std.simd.u8x32` writes safe 32-byte SIMD code with no `unsafe` block.",
      "Loop bounds like `pos + 32 <= data.len()` let release builds eliminate extra bounds checks.",
      "`pkg/ui` builds apps that run on macOS, Linux, and in the browser (`ui.web`).",
      "`ui.app.run` wires `draw` and `on` inside `provide { ui.WindowHost }`.",
      "Blood compiles to WebAssembly (`wasm32-unknown`, requiring `wasm-ld`).",
    ],
  },
];

export function getLesson(id) {
  const num = Number(id);
  for (let i = 0; i < LESSONS.length; i += 1) {
    if (LESSONS[i].id === num) return LESSONS[i];
  }
  return null;
}
