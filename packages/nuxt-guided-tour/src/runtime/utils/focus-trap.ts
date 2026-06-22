/**
 * Shared focus-trap helper for the Tour* modal dialogs.
 *
 * Each dialog sets initial focus on open; this keeps Tab / Shift+Tab cycling
 * within the dialog so keyboard focus cannot escape to the page behind the
 * modal — part of the WCAG 2.1 AA dialog pattern and the behaviour the dialog
 * comments already promise. (Security audit 2026-06-22, finding #4.)
 */

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(',')

/**
 * Call from a dialog's keydown handler. When Tab / Shift+Tab would move focus
 * past the last / first focusable element inside `container`, it wraps to the
 * other end. If nothing inside is focusable, focus is kept on the container.
 */
export function trapTabKey(event: KeyboardEvent, container: HTMLElement | null): void {
  if (event.key !== 'Tab' || !container) return

  const focusable = Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
  )

  const first = focusable[0]
  const last = focusable[focusable.length - 1]

  // Nothing focusable inside — keep focus pinned to the dialog itself.
  if (!first || !last) {
    event.preventDefault()
    container.focus()
    return
  }

  const active = document.activeElement

  if (event.shiftKey && (active === first || active === container)) {
    event.preventDefault()
    last.focus()
  }
  else if (!event.shiftKey && active === last) {
    event.preventDefault()
    first.focus()
  }
}
