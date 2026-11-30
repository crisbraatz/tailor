# Structural patterns

## Adapter — [refactoring.guru](https://refactoring.guru/design-patterns/adapter)
- **Intent**: make an existing interface fit the one your code expects.
- **Use when**: integrating a third-party library or legacy component behind your own contract.
- **Avoid when**: you own both sides; change the interface instead.

## Bridge — [refactoring.guru](https://refactoring.guru/design-patterns/bridge)
- **Intent**: split an abstraction from its implementation so both vary independently.
- **Use when**: two dimensions of variation would otherwise multiply subclasses.
- **Avoid when**: only one dimension varies.

## Composite — [refactoring.guru](https://refactoring.guru/design-patterns/composite)
- **Intent**: treat individual objects and groups of objects uniformly through one interface.
- **Use when**: the domain is a tree (menus, folders, organization charts, pricing rules).
- **Avoid when**: leaves and groups need very different operations.

## Decorator — [refactoring.guru](https://refactoring.guru/design-patterns/decorator)
- **Intent**: add behavior to an object by wrapping it, without changing its class.
- **Use when**: cross-cutting behavior (caching, retries, logging) must be combined freely; prefer the framework's middleware or pipeline when it exists.
- **Avoid when**: the wrapping order becomes hard to reason about.

## Facade — [refactoring.guru](https://refactoring.guru/design-patterns/facade)
- **Intent**: offer one simple entry point to a complex subsystem.
- **Use when**: callers need a small part of a large API or a multi-step workflow.
- **Avoid when**: it turns into a god object that every module depends on.

## Flyweight — [refactoring.guru](https://refactoring.guru/design-patterns/flyweight)
- **Intent**: share common state among many fine-grained objects to save memory.
- **Use when**: profiling shows millions of similar objects.
- **Avoid when**: there is no measured memory problem.

## Proxy — [refactoring.guru](https://refactoring.guru/design-patterns/proxy)
- **Intent**: stand in for another object to control access, defer creation or add remote access.
- **Use when**: lazy loading, access control or remote calls must be transparent to callers.
- **Avoid when**: it hides expensive network calls behind what looks like a cheap local call.
