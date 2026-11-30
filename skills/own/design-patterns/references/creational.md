# Creational patterns

## Factory Method — [refactoring.guru](https://refactoring.guru/design-patterns/factory-method)
- **Intent**: let subclasses or callers decide which concrete product to create through one creation method.
- **Use when**: code must create objects whose exact type varies by configuration or context.
- **Avoid when**: there is only one product type; a constructor is clearer.

## Abstract Factory — [refactoring.guru](https://refactoring.guru/design-patterns/abstract-factory)
- **Intent**: create families of related objects that must be used together, without naming concrete types.
- **Use when**: the system must switch between consistent product families (for example, two storage providers with matching readers and writers).
- **Avoid when**: there is a single family; it adds a layer of indirection for nothing.

## Builder — [refactoring.guru](https://refactoring.guru/design-patterns/builder)
- **Intent**: assemble a complex object step by step, separating construction from representation.
- **Use when**: an object has many optional parts or must be validated as a whole before use.
- **Avoid when**: the language offers named or default parameters, records or object initializers that already read clearly.

## Prototype — [refactoring.guru](https://refactoring.guru/design-patterns/prototype)
- **Intent**: create new objects by copying a configured existing one.
- **Use when**: building an object from scratch is expensive and copies differ only slightly.
- **Avoid when**: deep copies are hard to get right for the object graph; prefer explicit construction.

## Singleton — [refactoring.guru](https://refactoring.guru/design-patterns/singleton)
- **Intent**: guarantee one instance with a global access point.
- **Use when**: almost never by hand. Register the object with a single lifetime in the dependency injection container instead.
- **Avoid when**: it hides dependencies, complicates tests and creates shared mutable state.
