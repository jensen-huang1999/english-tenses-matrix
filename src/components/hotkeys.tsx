import { Button } from 'antd';
import React, { useCallback, useEffect, useState } from 'react';
import styled from 'styled-components';
import {
  actions,
  bindingError,
  defaultHotkeys,
  descriptions,
  formatHotkey,
  hotkeyTitle,
  type HotkeyAction,
  type HotkeysMap,
  isTypingShortcut,
  listenForHotkeys,
  modifiers,
  saveHotkeys,
} from '../hotkeys';

const Panel = styled.div`
  p, dl, dd {
    margin: 0;
  }

  p, small {
    color: #595959;
  }

  dl {
    margin: 12px 0;
  }

  dl > div, footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 16px;
  }

  dl > div {
    padding: 10px 0;
    border-bottom: 1px solid #f0f0f0;
  }

  dt {
    flex: 1 1 13rem;
  }

  small {
    display: block;
    font-size: 0.8125rem;
  }

  dd button {
    min-width: 7.5rem;
    max-width: 100%;
    height: auto;
    min-height: 32px;
    white-space: normal;
    font-weight: 500;
  }

  [role='alert'] {
    color: #b42318;
    margin-bottom: 12px;
  }

  footer small {
    flex: 1 1 13rem;
  }
`;

type HotkeysProps = {
  keys: HotkeysMap;
  onChange: (keys: HotkeysMap) => void;
};

export function Hotkeys({ keys, onChange }: HotkeysProps) {
  const [editing, setEditing] = useState<HotkeyAction | null>(null);
  const [error, setError] = useState('');

  const save = useCallback((next: HotkeysMap) => {
    onChange(next);
    setEditing(null);
    setError(saveHotkeys(next) ? '' : 'Хранилище недоступно. Настройки действуют до перезагрузки страницы.');
  }, [onChange]);

  useEffect(() => {
    if (!editing) return;
    return listenForHotkeys(key => {
      if (key === 'Escape') {
        setEditing(null);
        setError('');
        return;
      }
      if (key === 'Backspace' && !defaultHotkeys[editing]) {
        save({ ...keys, [editing]: '' });
        return;
      }
      const issue = bindingError(editing, key, keys);
      if (issue) {
        setError(issue);
        return;
      }
      save({ ...keys, [editing]: key });
    }, { recording: true });
  }, [editing, keys, save]);

  return (
    <Panel
      lang="ru"
    >
      <p
        role="status"
      >
        {editing
          ? 'Нажмите новую клавишу или сочетание. Для отмены нажмите Esc.'
          : 'Выберите клавишу, чтобы изменить её. Настройки сохраняются в этом браузере.'}
        {editing && !defaultHotkeys[editing] && keys[editing] && ' Чтобы убрать назначение, нажмите Backspace.'}
      </p>
      <dl>
        {actions.map(action => (
          <div
            key={action}
          >
            <dt>
              {descriptions[action]}
              {isTypingShortcut(keys[action]) && (
                <small>{keys[action] === 'Space' ? 'Вне полей ввода и кнопок' : 'Вне полей ввода'}</small>
              )}
              {modifiers.includes(keys[action]) && (
                <small>Нажмите и отпустите {formatHotkey(keys[action])} отдельно</small>
              )}
            </dt>
            <dd>
              <Button
                type={editing === action ? 'primary' : 'default'}
                aria-pressed={editing === action}
                aria-label={`${hotkeyTitle(action, keys[action])}. ${editing === action ? 'Отменить запись' : 'Назначить клавишу'}`}
                onClick={() => {
                  setError('');
                  setEditing(editing === action ? null : action);
                }}
              >
                {editing === action ? 'Отмена' : formatHotkey(keys[action]) || 'Назначить'}
              </Button>
            </dd>
          </div>
        ))}
      </dl>
      {error && (
        <p
          role="alert"
        >{error}</p>
      )}
      <footer>
        <small>Tab, Shift + Tab и Esc сохраняют стандартные действия браузера.</small>
        <Button
          onClick={() => { save(defaultHotkeys); }}
        >
          Сбросить клавиши
        </Button>
      </footer>
    </Panel>
  );
}
