# Astro idioms

## Scoped styling

Avoid putting a style specific to a callout in the global theme:

```astro
<style is:global>
  .callout { border-color: var(--color-accent); }
</style>
```

Prefer the component's scoped style:

```astro
<style>
  .callout { border-color: var(--color-accent); }
</style>
```

## Typed component inputs

Avoid leaving component inputs implicit:

```astro
---
const { heading } = Astro.props;
---
```

Prefer a props contract at the boundary:

```astro
---
interface Props {
  heading: string;
}

const { heading } = Astro.props;
---
```
