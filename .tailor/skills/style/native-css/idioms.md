# CSS idioms

## Use semantic values

Avoid duplicating a theme value inside a component:

```css
.panel {
  background: #f8f4ec;
}
```

Prefer a semantic token resolved by the active theme:

```css
.panel {
  background: var(--color-surface);
}
```

## Keep selectors local and simple

Avoid selectors whose meaning depends on unrelated wrapper elements:

```css
main .feature .panel > .caption {
  color: var(--color-muted);
}
```

Prefer a scoped selector in the Astro component that owns the caption:

```css
.caption {
  color: var(--color-muted);
}
```
