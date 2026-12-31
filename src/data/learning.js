// Learning-loop content derived only from facts already taught and sourced
// in src/data/lessons.js. No new Blood syntax or APIs are introduced here:
// mysteries and inline checks restate lesson rules, exercises ask the
// learner to reproduce or vary the sourced hero sample in a local project,
// and diagrams sketch the lesson model in words.

function item(q, correct, wrongA, wrongB, why) {
  return { q: q, choices: [correct, wrongA, wrongB], answer: 0, why: why };
}

export const MYSTERIES = {
  1: item(
    "Predict first: a Blood file contains a `/* note */` block comment. What happens?",
    "It is a syntax error: only `//` and `///` comments exist",
    "It works, like in Rust and C",
    "It works only above `pub fn main`",
    "Lesson 1 checklist: only `//` and `///` comments exist, and `/* */` is a syntax error."
  ),
  2: item(
    "Predict first: integer `+` overflows at runtime in Blood. What happens by default?",
    "It traps, unless the code opts into `@overflow(wrap)`",
    "It wraps silently, like release-mode Rust",
    "It widens the value to the next integer type",
    "Arithmetic is overflow-checked and traps by default. Wrapping is an explicit opt-in."
  ),
  3: item(
    "Predict first: a door is modelled with two booleans, `open` and `locked`. Which state can this model wrongly represent?",
    "Open and locked at the same time",
    "Closed and unlocked",
    "Open and unlocked",
    "Two booleans allow the invalid combination. An enum with distinct variants prevents it by construction."
  ),
  4: item(
    "Predict first: you hold a `view str` and want to keep an owned copy after the loan ends. What do you write?",
    "Call `.to_owned()` on the view, explicitly",
    "Nothing: the view silently becomes owned",
    "Wrap it in a reference count",
    "Blood never hides copies or reference counts. `.to_owned()` owns a view and `.clone()` duplicates an owner."
  ),
  5: item(
    "Predict first: two `defer` blocks are registered, then the function fails. In what order do they run?",
    "Reverse order, last registered first, on the error exit too",
    "Registration order, and only on success",
    "They are skipped when the function fails",
    "`defer` runs LIFO on normal and error exits. `errdefer` is the one that runs on failure only."
  ),
  6: item(
    "Predict first: a fetched dependency package wants filesystem access. What does it get by default?",
    "No capabilities, until granted in `package.blood`",
    "The same capabilities as `pub fn main`",
    "Read-only access to the project folder",
    "External packages get no capabilities unless granted in `package.blood`."
  ),
  7: item(
    "Predict first: a property test fails on a random input. How do you reproduce that exact failure later?",
    "Use the printed `--replay` token, or `--seed S`, with `blood test`",
    "Re-run until the same random input appears by chance",
    "Property failures cannot be reproduced",
    "Shrinking prints a replay token, and `--replay TOKEN` or `--seed S` reproduces the failure."
  ),
  8: item(
    "Predict first: model checking finishes but only explored part of the state space. Which verdict family covers that?",
    "A bounded or sampled verdict, not `.Proved`",
    "`.Proved`, because no violation was found",
    "`.Violated`, because exploration was incomplete",
    "`Proof` verdicts separate `.Proved` from `.Bounded`, `.Sampled`, `.Violated`, and `.Unknown`."
  ),
  9: item(
    "Predict first: `match` over a `Month` value lists cases 1 through 12 and no fallback arm. Is that exhaustive?",
    "Yes: the refinement rules out every other value",
    "No: a fallback arm is always required",
    "Only if the match returns `str`",
    "The `where` predicate rules out 0 and 13..255, so cases 1 to 12 cover every possible `Month`."
  ),
  10: item(
    "Predict first: a JSON field must be renamed and empty optionals omitted. Where is that declared?",
    "In field attributes such as `rename` and `omit_empty` under `@derive(std.Json)`",
    "In a separate runtime configuration file",
    "By renaming the struct field itself",
    "`@derive(std.Json)` supports field attributes like `rename: \"target\"` and `omit_empty: true`."
  ),
  11: item(
    "Predict first: `scope(max_concurrency = 2)` forks four tasks. How many run at once, and when does the scope return?",
    "At most two at once, and only after every child has joined",
    "All four at once: the bound is only a hint",
    "Two at once, but the scope returns when the first two finish",
    "The scope bounds active `fork` tasks and joins every child before returning."
  ),
  12: item(
    "Predict first: one `pkg/ui` app codebase targets desktop and browser. Which platforms does the lesson claim?",
    "macOS, Linux, and the browser through `ui.web`",
    "Windows, macOS, and Linux only",
    "Browser only, through WebAssembly",
    "The lesson claims macOS, Linux, and browser (`ui.web`) for the same `pkg/ui` app code."
  ),
};

export function getMystery(lessonId) {
  return MYSTERIES[lessonId] || null;
}

// One quick check per concept section, in section order. Each restates a
// rule from that section so the check never tests untaught material.
export const INLINE_CHECKS = {
  1: [
    item("Which names work bare, without a dot path?", "Only `@prelude` names like `Vec` and `Option`", "Any `std` name", "Any name from the same package", "Only `@prelude` names work bare. Everything else uses full dot paths."),
    item("What is the value of a block in Blood?", "Its final expression", "Always unit, unless `return` is written", "Its first expression", "The last expression in a block is its return value, and `if` is an expression."),
    item("How do you write a literal dollar sign in a string?", "`$$`", "`\\$`", "`${\"$\"}` is the only way", "`$name` and `${expr}` interpolate, and `$$` is a literal dollar sign."),
    item("Where do you run the samples from this course?", "In a local Blood project with `blood check`, `blood test`, and `blood run`", "In a Run button on this page", "In the browser console", "There is no in-browser Blood compiler. Reference code blocks are read-only with Copy, and the exercise editor is only a draft that never runs code."),
  ],
  2: [
    item("When does a numeric literal need a suffix or annotation?", "When context does not fix its type, or the compiler raises `untyped_literal`", "Always, on every literal", "Never: literals are untyped", "Omit suffixes when context fixes the type. Annotate or suffix when ambiguous."),
    item("Where does `mut` belong in Blood?", "On parameters and call-site arguments, never in `let mut`", "On every mutable local: `let mut`", "Only on struct fields", "`let` is mutable by default. Parameters are read-only borrows unless marked `mut` or `move`."),
    item("How are list comprehensions used for transformed items?", "They keep any `.clone()` visible in the expression", "They clone silently for convenience", "They replace `for` loops entirely", "Comprehensions keep cloning explicit, matching the no-hidden-copies rule."),
    item("What does `for x in move xs` do?", "Consumes the `Vec` while iterating", "Borrows each element read-only", "Edits elements in place", "Borrow is the default, `mut xs` edits in place, and `move xs` consumes."),
  ],
  3: [
    item("How does struct update syntax fill remaining fields?", "`Row { n: 6, ..old }` takes the rest from `old`", "Missing fields become zero values", "Missing fields are a compile error always", "Update syntax fills remaining fields from the named value, and fields may carry defaults."),
    item("Why prefer an enum over boolean flag pairs?", "Invalid state combinations cannot exist", "Enums are always smaller in memory", "Booleans cannot be struct fields", "Distinct variants prevent invalid combinations by construction."),
    item("What must a `match` cover?", "Every variant of the enum", "Only the variants you care about", "At least two variants", "`match` is an expression and must be exhaustive. Guards are read-only."),
    item("When do you prefer `if x is .Some(v)` over `match`?", "For a single variant check", "When matching every variant", "Never: `is` is deprecated", "Single-case checks use `is` or `let ... else`. Full coverage uses `match`."),
  ],
  4: [
    item("What does a plain `str` own that a `view str` does not?", "Its bytes, with no hidden reference count", "A reference count shared with views", "Nothing: both are views", "Plain `str` owns its bytes. `-> view str` lends bytes from its inputs."),
    item("What happens if you return a view of a local variable?", "It is rejected as `view_escapes`", "The local is moved to the heap automatically", "It works if the caller is in the same file", "Origins are tracked, and returning a view of a local is rejected."),
    item("While a view is live, what does the compiler block?", "Mutating or moving the borrowed value", "Reading the borrowed value", "Calling any function", "One writer or many readers: mutation and moves wait until the loan ends at last use."),
    item("What is the default parameter mode?", "Read borrow, written as plain `x: T`", "Move, transferring ownership", "Exclusive write borrow", "Write `mut x: T` or `move x: T` explicitly, and repeat the mode at call sites."),
  ],
  5: [
    item("What happens when you `fail` with an error not listed in `fails`?", "A compile error: `unhandled_failure`", "It is added to the signature automatically", "It becomes a panic at runtime", "Raised errors must be declared. Tests infer `fails` automatically."),
    item("What does `??` do that `?` does not?", "Supplies a fallback value instead of propagating", "Propagates faster", "Converts the result to `Option`", "`?` propagates. `??` provides a default when a call fails or yields `.None`."),
    item("How do you inspect a `Result` from `try expr`?", "With `is .Err`, or by matching `.Ok` and `.Err`", "By catching it with `catch` afterwards", "Results cannot be inspected", "`try` without `catch` produces a `Result<T, E>` value you can match."),
    item("When does `errdefer` run?", "Only when leaving via a failure", "On every exit, before `defer`", "Only on normal return", "`defer` runs on all exits in reverse order. `errdefer` runs on failure only and cannot fail."),
  ],
  6: [
    item("How are service calls resolved?", "Statically at compile time, with no runtime container", "Through a runtime dependency container", "By reflection on first use", "The signature lists services, and the compiler resolves calls statically."),
    item("Which layers does a test supply with `provide`?", "Deterministic ones such as `std.sys.MemFs` and `std.sys.Clock.Fixed`", "The live host layers, always", "No layers: tests skip effects", "Eligible `main` gets default host layers. Tests provide in-memory layers explicitly."),
    item("What can a fault-injection test verify for `save_note`?", "That a scheduled write fault leaves the original file preserved by `write_atomic`", "That the real disk never fails", "That mocks match production timing", "Simulated disks schedule faults without changing production code."),
    item("Why do tiny config helpers stay fast to test?", "Effects are explicit, so tests wire in-memory layers and stay isolated", "They bypass the type checker in tests", "They run on a background thread", "Typed effects keep even small helpers isolated and race-free under test layers."),
  ],
  7: [
    item("What turns a `test` into a property test?", "Adding `(seed: u64, mut random: std.Tape)`", "Naming it with the word property", "Running it with `--fuzz` only", "The seeded tape parameter enables generated inputs and shrinking."),
    item("What was the vault bug the property test catches?", "`.Withdraw` forgot the lock check that `.Deposit` had", "`.Deposit` ignored the balance", "Locking never set the flag", "Once locked, the balance must never drop. Withdraw broke that invariant."),
    item("What does shrinking search for?", "A smaller input that still breaks the assertion", "The fastest failing input", "A proof that no input fails", "The runner shrinks the tape toward a minimal reproducer and prints a replay token."),
    item("When do you use `verify.property(seed:, trials:)`?", "For a fixed seed and trial count inside a plain test", "To replace all property tests", "Only in release builds", "It runs fixed-budget property checks inside regular tests."),
  ],
  8: [
    item("How does model checking differ from property testing?", "It explores every reachable state of a finite model instead of sampling", "It samples more random executions", "It only checks the initial state", "Exhaustive exploration proves invariants or returns the shortest counterexample."),
    item("With `interlock: true`, what is blocked?", "Opening a cleared door while the other door is already open", "Clearing either door", "Closing an open door", "The interlock prevents both doors being open together."),
    item("Which method records a broken invariant?", "`check`", "`init`", "`actions`", "`init` starts, `actions` enables, `step` transitions, and `check` records violations."),
    item("What does a `.Proved` verdict mean here?", "The invariant held over the explored model", "The program has no bugs anywhere", "Exploration stopped early", "Verdicts distinguish proved, bounded, sampled, violated, and unknown."),
  ],
  9: [
    item("What does `type Month = u8 where self >= 1 && self <= 12` restrict?", "The values a `Month` can hold, to 1 through 12", "Only literal arguments at call sites", "The size of `Month` to 12 bytes", "The predicate constrains the type itself, so matches need no impossible arms."),
    item("Which literal calls pass directly for `quarter(m: Month)`?", "`quarter(1)` through `quarter(12)`, with no wrapping", "Only variables, never literals", "Any `u8` literal", "Valid literals pass directly. Out-of-range literals fail to compile."),
    item("How do you validate a runtime `u8` as a `Month`?", "With an `if` guard, or `Month.check(n)` returning `Option<Month>`", "With an `as` cast", "Runtime values are trusted", "Unchecked violations trap. Guards and `.check` validate runtime input."),
    item("Why is `Option<Month>` one byte?", "An unused byte value represents `.None`", "Option tags are always free", "Month is stored in a nibble", "Values outside 1..12 are free, so one of them encodes `.None`."),
  ],
  10: [
    item("What does `@derive(std.Json)` generate?", "Both `std.json.encode` and `std.json.decode`", "Only an encoder", "A runtime reflection table", "Derive runs Blood functions at compile time to generate the codec pair."),
    item("What do struct field defaults become under `cli.Command`?", "Flag defaults", "Required positional arguments", "Environment variables", "Fields and defaults become CLI flags, parsed by `cli.parse`."),
    item("What layout does `Star.SoA` use?", "Separate `x` and `y` columns, preserving row order on `.push(row)`", "Interleaved structs, like an array of `Star`", "A hash map keyed by row", "Structure-of-Arrays stores each field in its own contiguous column."),
    item("What is generated from one `service` under `http.Api`?", "Routers, clients, and typed URL builders", "Only a server router", "Only URL strings", "Path parameters are percent-encoded into a single path segment."),
  ],
  11: [
    item("What does `all` do when one branch fails?", "Fails, cancelling and joining its siblings", "Waits for every branch to succeed anyway", "Returns the successful branches only", "`race` takes the first result and `race_ok` the first success."),
    item("How is a `fork` result consumed?", "With `.join()`, `.join_ok()`, or `.cancel()` on the linear task", "It is ignored automatically", "By awaiting it in any order, repeatedly", "Each fork returns a linear `Task<T, E>` that must be consumed."),
    item("What happens to `std.tasks.sleep` on cancellation?", "It fails with `std.tasks.Cancelled` and `defer` cleanup still runs", "It sleeps to completion before unwinding", "It restarts after cancellation", "Scopes wait for cancelled tasks to finish unwinding and cleanup."),
    item("How do tests run concurrency deterministically?", "Provide `std.tasks.Tasks.Deterministic` for fibers and virtual time", "Add sleeps until timing stabilises", "Disable cancellation in tests", "Production provides `PoolTasks`. Tests swap in deterministic fibers."),
  ],
  12: [
    item("What does `std.simd.u8x32.splat(b)` do?", "Broadcasts one byte across 32 lanes", "Loads 32 bytes from memory", "Compares 32 bytes for equality", "`splat` broadcasts, `load` reads 32 bytes, and the loop bound proves safety."),
    item("What does the compiled loop check once per 32 bytes?", "The length, with no extra bounds check before the vector compare", "Each byte individually", "Nothing: length is never checked", "The `pos + 32 <= data.len()` condition lets release builds drop inner checks."),
    item("Which pair drives a `pkg/ui` app?", "`draw(state, mut v)` and `on(mut state, move msg, mut cmds)`", "`render` and `update` from a framework trait", "A single `main` loop you write by hand", "`ui.app.run` wires `draw` and `on` inside `provide { ui.WindowHost }`."),
    item("What does the WebAssembly target need?", "`--target wasm32-unknown`, with `wasm-ld` available", "A JavaScript rewrite of the app", "Unsafe blocks around every kernel", "Blood compiles to WebAssembly for kernels and `ui.web` apps in the browser."),
  ],
};

export function getInlineCheck(lessonId, sectionIndex) {
  const checks = INLINE_CHECKS[lessonId];
  if (!checks) return null;
  return checks[sectionIndex] || null;
}

// Exercise prompts. Checking is a truthful self-check only: the learner
// runs code in a local Blood project and ticks criteria. This site never
// compiles, runs, or grades Blood code.
export const EXERCISES = {
  1: "Copy the hero sample into a local project, run it, then change the printed text to interpolate a local name with `$name`. Predict the output before each run.",
  2: "Copy the hero sample, then rewrite the loop as a list comprehension that keeps `.clone()` visible. Note where `mut` would belong if a parameter had to change.",
  3: "Copy the hero sample, then add one enum variant of your own naming and update every `match` until it is exhaustive again. Use `.Some(x)` spelling throughout.",
  4: "Copy the hero sample, then try moving an input while the returned view is still used. Read the compile error, then fix it by ending the loan earlier or copying with `.to_owned()`.",
  5: "Copy the hero sample, then call it with a value over the limit three ways: propagate with `?`, default with `??`, and inspect with `try` and no `catch`.",
  6: "Copy the hero sample, then write a test that provides `std.sys.MemFs` and `std.sys.Clock.Fixed`. Confirm the production function did not change.",
  7: "Copy the hero property test, break the lock rule in one action in your copy, and watch shrinking reduce the failure. Replay it with the printed token.",
  8: "Copy the hero model test, flip `interlock` to `false` in your copy, and read the shortest counterexample path the checker reports.",
  9: "Copy the hero sample, then try `quarter(13)` and a runtime value through `Month.check(n)`. Note which failure is compile-time and which returns `.None`.",
  10: "Copy the hero sample, rename one JSON field with an attribute, and encode a value with the optional field empty to see `omit_empty` work.",
  11: "Copy the hero scope sample, then lower `max_concurrency` to 1 and raise it to 4. Predict which forks wait, and confirm the scope still joins every child.",
  12: "Copy the hero sample and trace one 32-byte block by hand: where is the length proved, and where does the tail loop take over?",
};

export function getExercise(lessonId) {
  return EXERCISES[lessonId] || null;
}
