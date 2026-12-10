import { Button, Card, List, Space } from 'antd';
import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import type { QuizMistake, QuizStats } from '../quiz';
import { QuizMapTableCellNumberToTensesNaming } from '../quiz-map-table-cell-number-to-tenses-naming';

const Results = styled.main`
  box-sizing: border-box;
  display: grid;
  flex: 1;
  place-items: center;
  min-height: 100vh;
  padding: clamp(12px, 4vw, 40px);
  background: #f5f5f5;

  .ant-card {
    width: 100%;
    max-width: 38rem;
  }

  h1 {
    margin: 0 0 1.5rem;
    font-size: clamp(1.5rem, 4vw, 2rem);
    line-height: 1.2;
  }

  h2 {
    margin: 1.5rem 0 0.5rem;
    font-size: 1.2rem;
  }

  p {
    margin: 0 0 0.5rem;
    color: #595959;
  }

  dl {
    margin: 0;
  }

  dl > div {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.25rem 1rem;
    padding: 0.6rem 0;
    border-bottom: 1px solid #f0f0f0;
  }

  dd {
    margin: 0;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .result-actions {
    margin-top: 1.5rem;
  }

  .mistake {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .mistake h3 {
    margin: 0 0 0.4rem;
    font-size: 1rem;
  }

  .mistake p {
    margin: 0.2rem 0;
  }
`;

const number = new Intl.NumberFormat('ru-RU');
const percent = new Intl.NumberFormat('ru-RU', { style: 'percent', maximumFractionDigits: 2 });

const fieldLabels: Record<QuizMistake['field'], string> = {
  translate: 'Перевод',
  simplePast: 'Past Simple',
  usageInSentence: 'Предложение',
};

type QuizResultsProps = {
  isRetry: boolean;
  stats: QuizStats;
  mistakes: QuizMistake[];
  onRetry: () => void;
  onSetup: () => void;
};

export function QuizResults({ isRetry, stats, mistakes, onRetry, onSetup }: QuizResultsProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);

  const { completedVerbs, completedSentences, firstTrySentences, errors } = stats;
  const firstTryShare = completedSentences ? firstTrySentences / completedSentences : 0;
  const totalErrors = errors.translate + errors.simplePast + errors.usageInSentence;

  return (
    <Results
      lang="ru"
    >
      <Card>
        <h1
          ref={heading}
          tabIndex={-1}
        >
          {isRetry ? 'Работа над ошибками завершена' : 'Викторина завершена'}
        </h1>
        <dl>
          <div>
            <dt>{isRetry ? 'Глаголов повторено' : 'Глаголов пройдено'}</dt>
            <dd>{number.format(completedVerbs)}</dd>
          </div>
          <div>
            <dt>Предложений составлено</dt>
            <dd>{number.format(completedSentences)}</dd>
          </div>
          {completedSentences > 0 && (
            <div>
              <dt>Предложений с первой попытки</dt>
              <dd>{number.format(firstTrySentences)} из {number.format(completedSentences)} ({percent.format(firstTryShare)})</dd>
            </div>
          )}
        </dl>
        <h2>Ошибки при проверке</h2>
        <p>Каждая проверка добавляет по одной ошибке за каждое неверное поле.</p>
        <dl>
          <div>
            <dt>Перевод</dt>
            <dd>{number.format(errors.translate)}</dd>
          </div>
          <div>
            <dt>Форма Past Simple</dt>
            <dd>{number.format(errors.simplePast)}</dd>
          </div>
          <div>
            <dt>Предложение</dt>
            <dd>{number.format(errors.usageInSentence)}</dd>
          </div>
          <div>
            <dt>Всего ошибок</dt>
            <dd>{number.format(totalErrors)}</dd>
          </div>
        </dl>
        <Space
          className="result-actions"
          wrap
        >
          {mistakes.length > 0 && (
            <Button
              type="primary"
              onClick={onRetry}
            >
              Повторить ошибки
            </Button>
          )}
          <Button
            type={mistakes.length > 0 ? 'default' : 'primary'}
            onClick={onSetup}
          >
            Новая тренировка
          </Button>
        </Space>
        {mistakes.length > 0 && (
          <section
            aria-labelledby="quiz-mistakes-title"
          >
            <h2
              id="quiz-mistakes-title"
            >
              Задания с ошибками ({number.format(mistakes.length)})
            </h2>
            <List
              dataSource={mistakes}
              rowKey={item => [item.verb, item.field, item.tenseIndex, item.pronoun].join('/')}
              pagination={{ pageSize: 10, hideOnSinglePage: true, showSizeChanger: false, size: 'small' }}
              renderItem={item => (
                <List.Item>
                  <div
                    className="mistake"
                  >
                    <h3>{item.verb} — {fieldLabels[item.field]}</h3>
                    {item.tenseIndex !== undefined && (
                      <p>{QuizMapTableCellNumberToTensesNaming[item.tenseIndex]} · {item.pronoun}</p>
                    )}
                    <p>Последний неверный ответ — {item.answer.trim() || 'пустой ответ'}</p>
                    <p>Правильный ответ — {item.expected.join(' / ')}</p>
                    <p>Неверных попыток — {number.format(item.count)}</p>
                  </div>
                </List.Item>
              )}
            />
          </section>
        )}
      </Card>
    </Results>
  );
}
