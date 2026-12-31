export function isEditing(target: EventTarget | null): boolean {
  return target instanceof HTMLElement &&
    (target.isContentEditable || target.matches('input, textarea, select, [role="textbox"]'));
}

export function hasOpenDialog(): boolean {
  return Boolean(document.querySelector('.modal-backdrop-overlay, [aria-modal="true"], [role="dialog"], dialog[open]'));
}
