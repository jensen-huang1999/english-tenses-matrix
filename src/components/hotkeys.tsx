import React from 'react';
import styled from 'styled-components';

const Shortcuts = styled.dl`
  margin: 0;

  > div {
    display: grid;
    grid-template-columns: 7rem minmax(0, 1fr);
    align-items: center;
    gap: 12px;
    padding: 12px 0;
  }

  > div + div {
    border-top: 1px solid #f0f0f0;
  }

  dt {
    white-space: nowrap;
  }

  kbd {
    display: inline-block;
    padding: 2px 7px;
    border: 1px solid #d9d9d9;
    border-bottom-width: 2px;
    border-radius: 5px;
    background: #fafafa;
    font: inherit;
    font-weight: 500;
  }

  dd {
    margin: 0;
  }

  small {
    display: block;
    margin-top: 2px;
    color: #595959;
    font-size: 0.8125rem;
  }

  @media (max-width: 23rem) {
    > div {
      grid-template-columns: 1fr;
      gap: 6px;
    }
  }
`;

export function Hotkeys() {
  return (
    <Shortcuts
      lang="ru"
    >
      <div>
        <dt><kbd>Пробел</kbd></dt>
        <dd>
          Открыть Tenses Matrix
          <small>Вне полей ввода и кнопок</small>
        </dd>
      </div>
      <div>
        <dt><kbd>Enter</kbd></dt>
        <dd>Проверить ответ в текущей строке</dd>
      </div>
      <div>
        <dt><kbd>Tab</kbd></dt>
        <dd>Перейти к следующему элементу</dd>
      </div>
      <div>
        <dt><kbd>Shift</kbd> + <kbd>Tab</kbd></dt>
        <dd>Вернуться к предыдущему элементу</dd>
      </div>
      <div>
        <dt><kbd>Esc</kbd></dt>
        <dd>Закрыть открытое окно</dd>
      </div>
    </Shortcuts>
  );
}
