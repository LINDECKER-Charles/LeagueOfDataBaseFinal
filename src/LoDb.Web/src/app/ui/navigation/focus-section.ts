/** Marks a section made focusable here, so base.css hides its focus ring. */
const SECTION_TARGET = 'data-section-target';

/**
 * Moves the focus into a section without scrolling. A native `#` link moves the sequential
 * focus starting point to its target, so the next Tab enters the section: a section is not
 * focusable, and -1 lets it take the focus.
 */
export function focusSection(target: HTMLElement): void {
  if (!target.hasAttribute('tabindex')) {
    target.setAttribute('tabindex', '-1');
    target.setAttribute(SECTION_TARGET, '');
  }
  target.focus({ preventScroll: true });
}
