# Behavioral patterns

## Chain of Responsibility — [refactoring.guru](https://refactoring.guru/design-patterns/chain-of-responsibility)
- **Intent**: pass a request along a chain of handlers until one handles it.
- **Use when**: processing is a sequence of independent, reorderable steps (validation, middleware).
- **Avoid when**: the order is fixed and short; call the steps directly.

## Command — [refactoring.guru](https://refactoring.guru/design-patterns/command)
- **Intent**: turn a request into an object that can be queued, logged, retried or undone.
- **Use when**: you need undo, queues, scheduling or an audit of actions.
- **Avoid when**: a plain method call does the job.

## Iterator — [refactoring.guru](https://refactoring.guru/design-patterns/iterator)
- **Intent**: traverse a collection without exposing its structure.
- **Use when**: always through the language's native iteration protocol.
- **Avoid when**: writing a custom iterator class where a generator or built-in sequence works.

## Mediator — [refactoring.guru](https://refactoring.guru/design-patterns/mediator)
- **Intent**: centralize communication between components so they do not reference each other.
- **Use when**: many components interact in tangled ways.
- **Avoid when**: the mediator grows into a god object or merely forwards calls.

## Memento — [refactoring.guru](https://refactoring.guru/design-patterns/memento)
- **Intent**: capture and restore an object's state without breaking encapsulation.
- **Use when**: undo or snapshots are a requirement.
- **Avoid when**: state is large and snapshots are frequent; store deltas instead.

## Observer — [refactoring.guru](https://refactoring.guru/design-patterns/observer)
- **Intent**: notify subscribers when an object changes.
- **Use when**: other parts must react to events without coupling to the source; use the platform's events, signals or reactive streams.
- **Avoid when**: the flow becomes impossible to follow; prefer explicit calls for core business steps.

## State — [refactoring.guru](https://refactoring.guru/design-patterns/state)
- **Intent**: let an object change behavior when its internal state changes.
- **Use when**: a type has a lifecycle with rules per state (order: draft, paid, shipped).
- **Avoid when**: there are two or three states with trivial rules.

## Strategy — [refactoring.guru](https://refactoring.guru/design-patterns/strategy)
- **Intent**: make interchangeable algorithms behind one interface.
- **Use when**: the algorithm varies by configuration, customer or context; a function parameter is often enough.
- **Avoid when**: there is only one algorithm.

## Template Method — [refactoring.guru](https://refactoring.guru/design-patterns/template-method)
- **Intent**: define an algorithm's skeleton and let subclasses fill specific steps.
- **Use when**: several variants share most steps.
- **Avoid when**: inheritance is not idiomatic in the technology; prefer composition with Strategy.

## Visitor — [refactoring.guru](https://refactoring.guru/design-patterns/visitor)
- **Intent**: add operations to a stable object structure without changing its classes.
- **Use when**: the structure rarely changes but operations over it are added often (compilers, exporters).
- **Avoid when**: the language has pattern matching over closed hierarchies; use it instead.
