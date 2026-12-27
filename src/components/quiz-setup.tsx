import { Button, Card, Input, Radio } from 'antd';
import React, { useState } from 'react';
import styled from 'styled-components';
import { hotkeyTitle } from '../hotkeys';
import type { QuizSettings } from '../quiz';
import { verbsByType, type VerbFilter } from '../verbs_shuffled';

type QuizSetupProps = {
  maxSentences: number;
  onStart: (settings: QuizSettings) => void;
  soundHotkey: string;
  onOpenSoundSettings: () => void;
};

const filterOptions = [
  { value: 'all', label: 'Все' },
  { value: 'irregular', label: 'Только неправильные' },
  { value: 'regular', label: 'Только правильные' },
] as const;

const Setup = styled.main`
  box-sizing: border-box;
  flex: 1;
  display: grid;
  place-items: center;
  min-width: 0;
  min-height: 100vh;
  padding: 4rem clamp(12px, 4vw, 40px);
  background: #f5f5f5;

  .ant-card {
    width: 100%;
    max-width: 32rem;
  }

  h1 {
    margin: 0 0 1.5rem;
    font-size: clamp(1.5rem, 4vw, 2rem);
    line-height: 1.2;
  }

  form {
    display: grid;
    gap: 1.25rem;
  }

  fieldset {
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }

  label[for], legend {
    display: block;
    padding: 0;
    margin-bottom: 0.4rem;
    font-weight: 600;
  }

  .ant-radio-group {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .selection {
    flex-direction: column;
  }

  p {
    margin: 0.4rem 0 0;
    color: #595959;
  }
`;

export function QuizSetup({ maxSentences, onStart, soundHotkey, onOpenSoundSettings }: QuizSetupProps) {
  const [verbType, setVerbType] = useState<VerbFilter>('all');
  const [verbCount, setVerbCount] = useState(String(Math.min(10, verbsByType.all.length)));
  const [sentencesPerVerb, setSentencesPerVerb] = useState(String(Math.min(3, maxSentences)));
  const [selection, setSelection] = useState<QuizSettings['selection']>('popular');
  const maxVerbs = verbsByType[verbType].length;

  function changeVerbType(nextType: VerbFilter) {
    setVerbType(nextType);
    const limit = verbsByType[nextType].length;
    if (Number(verbCount) > limit) setVerbCount(String(limit));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (event.currentTarget.reportValidity()) {
      onStart({
        verbType,
        verbCount: Number(verbCount),
        sentencesPerVerb: Number(sentencesPerVerb),
        selection,
      });
    }
  }

  return (
    <Setup
      lang="ru"
    >
      <Card>
        <h1>Настройка тренировки</h1>
        <form
          onSubmit={handleSubmit}
        >
          <fieldset>
            <legend>Тип глаголов</legend>
            <Radio.Group
              name="quiz-verb-type"
              value={verbType}
            >
              {filterOptions.map(({ value, label }) => (
                <Radio
                  key={value}
                  value={value}
                  onChange={() => { changeVerbType(value); }}
                >
                  {label}
                </Radio>
              ))}
            </Radio.Group>
          </fieldset>
          <div>
            <label
              htmlFor="quiz-verb-count"
            >
              Количество глаголов
            </label>
            <Input
              id="quiz-verb-count"
              type="number"
              min={1}
              max={maxVerbs}
              step={1}
              required
              value={verbCount}
              onChange={event => { setVerbCount(event.target.value); }}
              aria-describedby="quiz-verb-range"
            />
            <p
              id="quiz-verb-range"
            >
              От 1 до {maxVerbs}.
            </p>
          </div>
          <div>
            <label
              htmlFor="quiz-sentence-count"
            >
              Предложений на каждый глагол
            </label>
            <Input
              id="quiz-sentence-count"
              type="number"
              min={0}
              max={maxSentences}
              step={1}
              required
              value={sentencesPerVerb}
              onChange={event => { setSentencesPerVerb(event.target.value); }}
              aria-describedby="quiz-sentence-range"
            />
            <p
              id="quiz-sentence-range"
            >
              От 0 до {maxSentences}. При 0 проверяются только перевод и Past Simple.
            </p>
          </div>
          <fieldset>
            <legend>Как выбрать глаголы</legend>
            <Radio.Group
              className="selection"
              name="quiz-selection"
              value={selection}
              options={[
                { value: 'popular', label: 'Выбрать самые популярные' },
                { value: 'leastPracticed', label: 'Выбрать глаголы с наименьшим числом полных ответов' },
              ]}
              onChange={event => { setSelection(event.target.value === 'leastPracticed' ? 'leastPracticed' : 'popular'); }}
            />
          </fieldset>
          <Button
            htmlType="button"
            aria-haspopup="dialog"
            aria-keyshortcuts={soundHotkey || undefined}
            title={hotkeyTitle('sound', soundHotkey)}
            onClick={onOpenSoundSettings}
          >
            Настройки звука
          </Button>
          <Button
            htmlType="submit"
            type="primary"
            size="large"
          >
            Начать тренировку
          </Button>
        </form>
      </Card>
    </Setup>
  );
}
