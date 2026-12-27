import { useEffect, useState } from 'react';
import { actions, defaultHotkeys, isTypingShortcut, listenForHotkeys, readHotkeys } from '../hotkeys';

export type Modal = 'verb' | 'matrix' | 'history' | 'sound' | 'hotkeys' | null;

function moveFocus(direction: 1 | -1) {
  const root = document.querySelector('dialog[open]') ?? document;
  const elements = Array.from(root.querySelectorAll<HTMLElement>('button, input, select, textarea, a[href], [tabindex]'))
    .filter(element => element.tabIndex >= 0 && element.getClientRects().length &&
      !element.matches(':disabled, input[type="radio"]:not(:checked)'));
  if (!elements.length) return;
  const index = elements.findIndex(element => element === document.activeElement);
  const from = index < 0 && direction === -1 ? 0 : index;
  elements[(from + direction + elements.length) % elements.length].focus();
}

function usesNativeKey(target: HTMLElement, key: string) {
  if (isTypingShortcut(key) && (target.isContentEditable || target.closest('input, textarea, select, [role="textbox"], [role="slider"]'))) {
    return true;
  }
  return (key === 'Space' || key === 'Enter') && Boolean(target.closest('button, a[href], summary, [role="button"]'));
}

export function useQuizHotkeys(active: boolean, modal: Modal, setModal: (next: Modal) => void) {
  const [keys, setKeys] = useState(readHotkeys);

  useEffect(() => listenForHotkeys((key, event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const form = target instanceof HTMLInputElement && target.form?.hasAttribute('data-answer') ? target.form : null;
    if (form && event.key === 'Enter') event.preventDefault();

    if (!key) return;
    const action = actions.find(name => keys[name] === key);
    if (!action || usesNativeKey(target, key)) return;
    if (action === 'next' || action === 'previous') {
      if (key === defaultHotkeys[action]) return;
      event.preventDefault();
      moveFocus(action === 'next' ? 1 : -1);
    } else if (action === 'close') {
      if (!modal || key === defaultHotkeys.close) return;
      event.preventDefault();
      setModal(null);
    } else if (action === 'check') {
      if (modal || !form) return;
      event.preventDefault();
      form.requestSubmit();
    } else {
      if (action === 'verb' && !active) return;
      if (modal && modal !== action) return;
      event.preventDefault();
      setModal(modal === action ? null : action);
    }
  }, { captureAlt: actions.some(action => keys[action] === 'Alt') }), [active, keys, modal, setModal]);

  return { keys, setKeys };
}
