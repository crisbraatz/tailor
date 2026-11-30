# TypeScript idioms

## Narrow external inputs

Avoid asserting the shape of JSON or browser event data:

```typescript
const preference = input as string;
```

Prefer a check at the boundary:

```typescript
const preference = typeof input === "string" ? input : undefined;
```

## Use descriptive names

Avoid abbreviations that obscure which preference is being read:

```typescript
const pref = readLanguagePreference();
```

Prefer the domain name:

```typescript
const languagePreference = readLanguagePreference();
```
