import { Button, Card, Checkbox, Input } from 'antd';
import React, { useState } from 'react';
import styled from 'styled-components';
import type { QuizSettings } from '../quiz';

type QuizSetupProps = {
  maxVerbs: number;
  maxSentences: number;
  onStart: (settings: QuizSettings) => void;
};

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

  label[for] {
    display: block;
    margin-bottom: 0.4rem;
    font-weight: 600;
  }

  p {
    margin: 0.4rem 0 0;
    color: #595959;
  }
`;

export function QuizSetup({ maxVerbs, maxSentences, onStart }: QuizSetupProps) {
  const [verbCount, setVerbCount] = useState(String(Math.min(10, maxVerbs)));
  const [sentencesPerVerb, setSentencesPerVerb] = useState(String(Math.min(3, maxSentences)));
  const [leastPracticed, setLeastPracticed] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (event.currentTarget.reportValidity()) {
      onStart({
        verbCount: Number(verbCount),
        sentencesPerVerb: Number(sentencesPerVerb),
        leastPracticed,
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
          <Checkbox
            checked={leastPracticed}
            onChange={event => { setLeastPracticed(event.target.checked); }}
          >
            Выбрать глаголы с наименьшим числом полных ответов
          </Checkbox>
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
