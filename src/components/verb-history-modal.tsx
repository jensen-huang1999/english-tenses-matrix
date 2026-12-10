import { Alert, Button } from 'antd';
import { useUnit } from 'effector-react';
import React, { useRef, useState } from 'react';
import styled from 'styled-components';
import {
  $historyStorageIssue,
  $verbHistory,
  importVerbHistory,
  serializeVerbHistory,
} from '../verb-history';
import { VERBS_SHUFFLED } from '../verbs_shuffled';
import { Dialog } from './dialog';

const Panel = styled.div`
  display: grid;
  gap: 16px;

  p, h3, dl, dd {
    margin: 0;
  }

  .chips, .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .chips {
    max-height: 40vh;
    overflow: auto;
    padding: 3px;
  }

  .chips button {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 4px 10px;
    border: 1px solid #d9d9d9;
    border-radius: 16px;
    background: white;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }

  .chips button[aria-pressed='true'] {
    background: #e6f4ff;
    border-color: #1677ff;
  }

  .chips button:hover {
    border-color: #1677ff;
  }

  .chips b, dd {
    font-variant-numeric: tabular-nums;
  }

  .details {
    padding: 12px 16px;
    border-radius: 8px;
    background: #f5f5f5;
  }

  dl > div {
    display: flex;
    justify-content: space-between;
    gap: 12px;
  }
`;

type ModalProps = { open: boolean; onClose: () => void };
const percent = new Intl.NumberFormat('ru-RU', { style: 'percent', maximumFractionDigits: 2 });

export function VerbHistoryModal({ open, onClose }: ModalProps) {
  const history = useUnit($verbHistory);
  const storageIssue = useUnit($historyStorageIssue);
  const [selected, setSelected] = useState(VERBS_SHUFFLED[0]);
  const [importing, setImporting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const record = history[selected.en];
  const total = Object.values(history).reduce((sum, entry) => sum + entry.completions, 0);

  function download() {
    const data = new Blob([serializeVerbHistory(history, true)], { type: 'application/json' });
    const url = URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'verb-statistics.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => { URL.revokeObjectURL(url); }, 1000);
  }

  async function readImport(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    setImporting(true);
    setFeedback(null);
    try {
      importVerbHistory(await file.text());
      setFeedback({ type: 'success', text: 'Статистика загружена из файла.' });
    } catch (error) {
      const text = error instanceof SyntaxError ? 'Файл не содержит корректный JSON.'
        : error instanceof Error ? error.message : 'Не удалось загрузить статистику.';
      setFeedback({ type: 'error', text });
    } finally {
      setImporting(false);
    }
  }

  return (
    <Dialog
      title="Статистика по глаголам"
      open={open}
      onClose={onClose}
      width={760}
    >
      <Panel
        lang="ru"
      >
        <p>Число рядом со словом показывает, сколько раз вы завершили этот глагол в основной тренировке. Нажмите на слово, чтобы увидеть ошибки, в том числе допущенные при повторе.</p>
        <div
          className="chips"
        >
          {VERBS_SHUFFLED.map(verb => (
            <button
              key={verb.en}
              type="button"
              aria-pressed={verb.en === selected.en}
              onClick={() => { setSelected(verb); }}
            >
              <span
                lang="en"
              >{verb.en}</span>
              <b>{history[verb.en].completions}</b>
            </button>
          ))}
        </div>
        <section
          className="details"
          aria-live="polite"
        >
          <h3>{selected.en} — {selected.ru}</h3>
          <dl>
            <div>
              <dt>Завершений</dt><dd>{record.completions}</dd>
            </div>
            <div>
              <dt>Доля всех завершений</dt><dd>{percent.format(total ? record.completions / total : 0)}</dd>
            </div>
            <div>
              <dt>Ошибок в переводе</dt><dd>{record.errors.translate}</dd>
            </div>
            <div>
              <dt>Ошибок в Past Simple</dt><dd>{record.errors.simplePast}</dd>
            </div>
            <div>
              <dt>Ошибок в предложениях</dt><dd>{record.errors.usageInSentence}</dd>
            </div>
          </dl>
        </section>
        <p>Статистика хранится в этом браузере. Импорт заменит статистику всех глаголов данными из файла JSON.</p>
        <div
          className="actions"
        >
          <Button
            onClick={download}
          >Экспорт JSON</Button>
          <Button
            loading={importing}
            onClick={() => fileInput.current?.click()}
          >Импорт JSON</Button>
          <input
            hidden
            ref={fileInput}
            type="file"
            accept=".json,application/json"
            onChange={event => void readImport(event)}
          />
        </div>
        {feedback && (
          <Alert
            role="status"
            type={feedback.type}
            message={feedback.text}
          />
        )}
        {storageIssue && (
          <Alert
            role="status"
            type="warning"
            message={storageIssue}
          />
        )}
      </Panel>
    </Dialog>
  );
}
