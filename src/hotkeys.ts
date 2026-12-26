export const defaultHotkeys = {
  matrix: 'Space',
  verb: 'Control',
  check: 'Enter',
  next: 'Tab',
  previous: 'Shift+Tab',
  close: 'Escape',
};

export type HotkeysMap = typeof defaultHotkeys;
export type HotkeyAction = keyof HotkeysMap;
export const actions = Object.keys(defaultHotkeys) as HotkeyAction[];
export const descriptions: Record<HotkeyAction, string> = {
  matrix: 'Открыть Tenses Matrix',
  verb: 'Показать или скрыть справку о глаголе',
  check: 'Проверить ответ в текущей строке',
  next: 'Перейти к следующему элементу',
  previous: 'Вернуться к предыдущему элементу',
  close: 'Закрыть открытое окно',
};

const storageKey = 'tenses-quiz.hotkeys';
const keyLabels: Record<string, string> = { Space: 'Пробел', Control: 'Ctrl', Escape: 'Esc', Meta: 'Cmd' };
const modifiers = ['Control', 'Alt', 'Shift', 'Meta'];
const editKeys = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'ArrowLeft', 'Home', 'End', 'Backspace', 'Delete'];
const otherKeys = ['Enter', 'PageUp', 'PageDown', 'Insert'];
const punctuation: Record<string, string> = {
  Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\',
  Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/',
};

export function formatHotkey(key: string) {
  return key.split('+').map(part => keyLabels[part] ?? part).join(' + ');
}

function isEditKey(key: string) {
  return /^[A-Z0-9]$/.test(key) || Object.values(punctuation).includes(key) || editKeys.includes(key);
}

export function isTypingShortcut(key: string) {
  return isEditKey(key.replace(/^Shift\+/, ''));
}

function isSupported(key: string) {
  if (modifiers.includes(key)) return true;
  const base = key.replace(/^(Control\+)?(Alt\+)?(Shift\+)?(Meta\+)?/, '');
  return isEditKey(base) || otherKeys.includes(base) || /^F([1-9]|1[0-9]|2[0-4])$/.test(base);
}

export function bindingError(action: HotkeyAction, key: string, keys: HotkeysMap) {
  const duplicate = actions.find(other => other !== action && keys[other] === key);
  if (duplicate) return 'Эта клавиша уже назначена для действия «' + descriptions[duplicate] + '».';
  if (key === defaultHotkeys[action]) return;
  if (key === 'Escape' || key === 'Tab' || key === 'Shift+Tab') return 'Эта клавиша нужна для навигации.';
  if (/^(Control|Meta)\+(Shift\+)?[ACVXYZ]$/.test(key)) return 'Это сочетание зарезервировано для работы с текстом.';
  if (action === 'check' && isTypingShortcut(key)) return 'Для проверки выберите клавишу, которая не нужна при вводе ответа.';
  if (!isSupported(key)) return 'Выберите другую клавишу или сочетание.';
}

export function readHotkeys(): HotkeysMap {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (!saved || typeof saved !== 'object') return defaultHotkeys;
    const keys = saved as HotkeysMap;
    if (actions.every(action => typeof keys[action] === 'string' && !bindingError(action, keys[action], keys))) {
      return keys;
    }
  } catch {
    return defaultHotkeys;
  }
  return defaultHotkeys;
}

export function saveHotkeys(keys: HotkeysMap) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(keys));
    return true;
  } catch {
    return false;
  }
}

function eventKey(event: KeyboardEvent) {
  if (event.key === ' ' || event.code === 'Space') return 'Space';
  if (/^Key[A-Z]$/.test(event.code)) return event.code.slice(3);
  if (/^Digit[0-9]$/.test(event.code)) return event.code.slice(5);
  if (punctuation[event.code]) return punctuation[event.code];
  return event.key.length === 1 ? event.key.toUpperCase() : event.key;
}

export function listenForHotkeys(handle: (key: string, event: KeyboardEvent) => void, recording = false) {
  let pendingModifier = '';

  function cancelModifier() {
    pendingModifier = '';
  }

  function keyDown(event: KeyboardEvent) {
    if (!event.repeat) cancelModifier();
    if (event.defaultPrevented || event.isComposing || event.key === 'Process' || event.key === 'Dead') return;
    if (recording || (event.repeat && event.key === 'Enter')) event.preventDefault();
    if (event.repeat) return;

    const key = eventKey(event);
    const held = modifiers.filter(modifier => event.getModifierState(modifier) && modifier !== key);
    if (modifiers.includes(key)) {
      if (!held.length) pendingModifier = key;
      return;
    }
    if (event.getModifierState('AltGraph')) return;
    handle([...held, key].join('+'), event);
  }

  function keyUp(event: KeyboardEvent) {
    const single = pendingModifier;
    cancelModifier();
    if (!single || event.key !== single || event.defaultPrevented || event.isComposing) return;
    if (recording) event.preventDefault();
    handle(single, event);
  }

  window.addEventListener('keydown', keyDown, recording);
  window.addEventListener('keyup', keyUp, recording);
  window.addEventListener('pointerdown', cancelModifier, true);
  window.addEventListener('wheel', cancelModifier, true);
  window.addEventListener('compositionstart', cancelModifier, true);
  window.addEventListener('blur', cancelModifier);
  return () => {
    window.removeEventListener('keydown', keyDown, recording);
    window.removeEventListener('keyup', keyUp, recording);
    window.removeEventListener('pointerdown', cancelModifier, true);
    window.removeEventListener('wheel', cancelModifier, true);
    window.removeEventListener('compositionstart', cancelModifier, true);
    window.removeEventListener('blur', cancelModifier);
  };
}
