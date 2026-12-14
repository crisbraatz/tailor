---
name: design-patterns
description: Chooses, applies and reviews classic design patterns (creational, structural, behavioral), detects code smells and picks refactoring techniques. Use when planning a design, when a change adds variation points or complexity, and when reviewing code for structure.
license: MIT
---

# Design patterns and refactoring

Original guidance written for Tailor. Each entry links to the corresponding page on
[refactoring.guru](https://refactoring.guru), an excellent visual reference; read it there for diagrams
and examples. This skill does not reproduce its content.

This skill is about **general design**: how responsibilities are split and how objects collaborate. The
project's architecture (layers, modules, services) and code style come from the project's level 2 skills.

## How to use

1. **Start simple.** Write the most direct code that passes the acceptance criteria. Patterns are a
   response to a real force (variation, coupling, lifecycle), never decoration.
2. **Name the force first.** Before introducing a pattern, state in one sentence what varies or what
   hurts. If you cannot, do not add the pattern.
3. **Prefer the language's idiom.** Many patterns are built into modern languages (iterators, first-class
   functions, dependency injection containers, events). Use the native construct the technology's owner
   recommends before hand-rolling the classic structure.
4. **Look for smells during review**, then pick the smallest refactoring that removes them
   ([smells](references/smells.md), [refactorings](references/refactorings.md)).
5. **Ask before changing an established pattern.** Introducing, replacing or removing a pattern that the
   project already relies on needs the user's approval and an ADR.

## Catalog

- [Creational](references/creational.md): how objects are created — Factory Method, Abstract Factory,
  Builder, Prototype, Singleton.
- [Structural](references/structural.md): how objects are composed — Adapter, Bridge, Composite,
  Decorator, Facade, Flyweight, Proxy.
- [Behavioral](references/behavioral.md): how objects collaborate — Chain of Responsibility, Command,
  Iterator, Mediator, Memento, Observer, State, Strategy, Template Method, Visitor.

## Review checklist

- Every pattern in the change answers a named force.
- No pattern is used where a plain function, a parameter or a native language feature would do.
- Names reveal intent (`OrderPricingStrategy`, not `OrderStrategyImpl2`).
- No smell from the [smells list](references/smells.md) was introduced.

## References

- [Refactoring.Guru — Design Patterns & Refactoring](https://refactoring.guru) — Version: living catalog — Verified: 2026-12-14
- Gamma, Helm, Johnson, Vlissides — *Design Patterns: Elements of Reusable Object-Oriented Software* (1994) — Verified: 2026-12-14
- Martin Fowler — *Refactoring: Improving the Design of Existing Code* (2nd edition, 2018) — Verified: 2026-12-14
