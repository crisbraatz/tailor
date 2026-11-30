# Code smells

Signs that a design needs attention. Detect them in review; fix them with the smallest refactoring that
works ([refactorings](refactorings.md)). Catalog: [refactoring.guru/refactoring/smells](https://refactoring.guru/refactoring/smells).

## Bloaters — code that grew too big
- [Long Method](https://refactoring.guru/smells/long-method): a function you must scroll or comment to understand.
- [Large Class](https://refactoring.guru/smells/large-class): a type with many unrelated responsibilities.
- [Primitive Obsession](https://refactoring.guru/smells/primitive-obsession): strings and numbers standing in for domain concepts (money, e-mail, identifiers).
- [Long Parameter List](https://refactoring.guru/smells/long-parameter-list): more than three or four parameters.
- [Data Clumps](https://refactoring.guru/smells/data-clumps): the same group of values travels together everywhere.

## Object-orientation abusers
- [Switch Statements](https://refactoring.guru/smells/switch-statements): the same type switch repeated in several places.
- [Temporary Field](https://refactoring.guru/smells/temporary-field): fields only meaningful in some situations.
- [Refused Bequest](https://refactoring.guru/smells/refused-bequest): subclasses that ignore what they inherit.
- [Alternative Classes with Different Interfaces](https://refactoring.guru/smells/alternative-classes-with-different-interfaces): two types doing the same thing with different method names.

## Change preventers
- [Divergent Change](https://refactoring.guru/smells/divergent-change): one type changes for many unrelated reasons.
- [Shotgun Surgery](https://refactoring.guru/smells/shotgun-surgery): one change forces edits in many types.
- [Parallel Inheritance Hierarchies](https://refactoring.guru/smells/parallel-inheritance-hierarchies): adding a subclass here forces one there.

## Dispensables
- [Comments](https://refactoring.guru/smells/comments): comments that explain what unclear code does.
- [Duplicate Code](https://refactoring.guru/smells/duplicate-code).
- [Lazy Class](https://refactoring.guru/smells/lazy-class): a type that does too little to justify itself.
- [Data Class](https://refactoring.guru/smells/data-class): data with behavior scattered elsewhere (fine for DTOs and records).
- [Dead Code](https://refactoring.guru/smells/dead-code).
- [Speculative Generality](https://refactoring.guru/smells/speculative-generality): abstractions for needs that do not exist.

## Couplers
- [Feature Envy](https://refactoring.guru/smells/feature-envy): a method more interested in another type's data.
- [Inappropriate Intimacy](https://refactoring.guru/smells/inappropriate-intimacy): types that depend on each other's internals.
- [Message Chains](https://refactoring.guru/smells/message-chains): `a.b().c().d()` navigation.
- [Middle Man](https://refactoring.guru/smells/middle-man): a type that only delegates.
- [Incomplete Library Class](https://refactoring.guru/smells/incomplete-library-class): a library missing what you need; wrap or extend it locally.
