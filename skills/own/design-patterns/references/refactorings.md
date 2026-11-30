# Refactoring techniques

Behavior-preserving changes, made in small steps with the tests green after each one. Catalog:
[refactoring.guru/refactoring/techniques](https://refactoring.guru/refactoring/techniques).

| Group | Typical moves | Fixes |
|---|---|---|
| [Composing methods](https://refactoring.guru/refactoring/techniques/composing-methods) | Extract Method, Inline Method, Extract Variable, Replace Temp with Query | Long Method, Comments, Duplicate Code |
| [Moving features between objects](https://refactoring.guru/refactoring/techniques/moving-features-between-objects) | Move Method, Move Field, Extract Class, Hide Delegate | Large Class, Feature Envy, Message Chains, Middle Man |
| [Organizing data](https://refactoring.guru/refactoring/techniques/organizing-data) | Replace Primitive with Object, Encapsulate Field, Replace Magic Number with Constant | Primitive Obsession, Data Clumps |
| [Simplifying conditional expressions](https://refactoring.guru/refactoring/techniques/simplifying-conditional-expressions) | Decompose Conditional, Replace Nested Conditional with Guard Clauses, Replace Conditional with Polymorphism | Switch Statements, Long Method |
| [Simplifying method calls](https://refactoring.guru/refactoring/techniques/simplifying-method-calls) | Rename Method, Introduce Parameter Object, Separate Query from Modifier | Long Parameter List, unclear names |
| [Dealing with generalization](https://refactoring.guru/refactoring/techniques/dealing-with-generalization) | Pull Up / Push Down Method, Extract Interface, Replace Inheritance with Delegation | Refused Bequest, Parallel Inheritance Hierarchies |

Rules:
- Refactor in its own step, never mixed with a behavior change in the same task.
- Keep every step green: formatter, analyzers and tests pass after each move.
- Stop when the smell is gone; do not refactor beyond the task's need.
