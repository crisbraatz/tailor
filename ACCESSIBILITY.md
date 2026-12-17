# Website accessibility

We aim to make the [Tailor website](https://crisbraatz.github.io/tailor/) usable with a keyboard, screen reader, zoom and reduced motion in English, Brazilian Portuguese and Spanish. Our target is [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/).

## Report a barrier

[Open a website issue](https://github.com/crisbraatz/tailor/issues/new/choose) and include as much of the following as you can:

- Page URL, language and the task you were trying to complete.
- What happened, what you expected and any workaround you found.
- Browser, operating system and relevant assistive technology or settings, if known.

A short description is enough. Screenshots and recordings are optional. Remove personal information before posting. Use the [private security channel](https://github.com/crisbraatz/tailor/blob/main/SECURITY.md) for vulnerabilities.

## Coverage and limitations

The [browser tests](tests/browser/) exercise keyboard navigation, focus, language selection, themes, reduced motion, responsive captions and selected pages with JavaScript disabled. Playwright runs Chromium, Firefox and WebKit. The [axe-core fixture](tests/browser/fixtures.ts) checks selected WCAG rules on the states visited by those tests.

The interactive interview requires JavaScript. Without it, visitors can read a prepared example. The entry page provides direct language links if automatic routing is unavailable.

Automated checks cannot establish full WCAG conformance. We have not verified the entire site with screen readers, reviewed every caption for timing and accuracy or audited every page at high zoom. A passing browser test does not establish that a task is easy to complete.

## Review changes manually

1. Navigate from the language selector through the demo, installer and Docs using only the keyboard. Check focus visibility, ordering and return after closing controls.
2. With a screen reader, check page language, heading order, control labels and announcement of interview updates.
3. Test both themes at 200% zoom and reflow at 320 CSS pixels. Look for hidden controls or text that requires horizontal scrolling.
4. Enable reduced motion and check the entry, demo and section navigation. Play the video with captions in each language and check timing against the audio.

Record the browser, assistive technology, language and outcome in the pull request. Include any remaining barriers.
