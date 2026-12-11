# Readability and technology idiom

**Goal**: every line of code looks like it was written by the team that owns the technology — well
formatted, well spaced, organized and idiomatic. This is guaranteed autonomously; never ask the user to
review style, whatever their profile.

## Layers

| Layer | Covers | Guaranteed by |
|---|---|---|
| Mechanical formatting | indentation, spaces, line breaks, braces | formatter in build and CI |
| Tool-checkable rules | one type per file, file name = type name, member order, commented-out or dead code | analyzers with **every** style rule as an error |
| Technology idiom | constructs, naming, early returns, logical blocks, comment policy | `idioms.md` + exemplar + readability review |
| Organization | folders, file and method size, where each thing lives | architecture skill + exemplar |

## Style skill format (level 2)

- `formatter`: the formatter configuration.
- `analyzers`: analyzer configuration with every style rule as an error.
- `idioms.md`: "avoid / prefer" code pairs distilled from the owner's style guide **and from the owner's
  real code** (their reference repositories). Examples teach more than rules.
- `references.md`: the official style guide and the owner's reference repositories.

## Source hierarchy

1. The **technology owner's** style guide defines what is right.
2. To check it: the owner's tool first; if none exists, the most adopted community tool, configured to
   follow the owner's guide, approved by the user in the normal level 2 flow (source and why).
3. Language without a modern guide → the guide of the framework in use (for example Spring for Java,
   Django for Python).

## Exemplar

- The scaffold never generates sample code.
- **Greenfield**: the first `tailor-add-feature` becomes the exemplar. It goes through every gate,
  including the readability review, and Tailor then records it in `.tailor/exemplar.md` (the list of
  files, one per layer) and in `state.json` → `exemplar`. Every later task receives the exemplar as
  mandatory reference: "write like this code".
- **Brownfield**: the first feature after `tailor-adopt-project` becomes the exemplar the same way; the
  existing code is never used as the standard. After it, compare the existing code with the style skills,
  the universal rules and the exemplar, and write the **readability debt list** into `project.md` →
  Pending. Each add/change suggests fixing part of it alongside the feature, until it is empty. New or
  changed code never adds debt.
- Until the exemplar exists, the readability review uses the style skills and the universal rules only.

## Universal rules

The technology's convention wins when it says otherwise.

- One public type per file, where the technology follows that convention.
- Comments only for "why", or API documentation where the technology uses it. No comments that repeat
  the code, no commented-out code, no dead code.
- A blank line between logical blocks.
- Short functions with early returns.
- Full names, no abbreviations, following the convention's casing.
- Member order following the technology's convention.

## Readability review

A dedicated step, separate from correctness and security, run by the **`plan` tier**.

**Criterion**: "Would a maintainer of this technology's official repository accept this code as it is,
looking only at its form?"

Compare with the exemplar, `idioms.md` and the universal rules. Report pass or fail with file, line, rule
and the concrete fix. Failed → back to execution, at most two attempts, then stop and ask
([pipeline.md](pipeline.md)).
