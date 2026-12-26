import { InfoCircleOutlined } from '@ant-design/icons';
import { Button, Divider, Input, type InputRef, Layout, Space } from 'antd';
import confetti, { type Options } from 'canvas-confetti';
import { useUnit } from 'effector-react';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import packageInfo from '../../package.json';
import imageTensesMatrix from '../images/tenses-matrix.png';
import {
  $currentWordCorrectness,
  $isFirstStepDone,
  $isSubmittedFirstStep,
  $isSubmittedSecondStep,
  $mistakes,
  $quiz,
  $stats,
  $values,
  eventSubmittedFirstStep,
  eventSubmittedSecondStep,
  fieldChanged,
  maxSentencesPerVerb,
  openSetup,
  previousSentence,
  quizStarted,
  retryMistakes,
} from '../quiz';
import { QuizMapTableCellNumberToTensesNaming } from '../quiz-map-table-cell-number-to-tenses-naming';
import { Dialog } from './dialog';
import { Hotkeys } from './hotkeys';
import { QuizResults } from './quiz-results';
import { QuizSetup } from './quiz-setup';
import { SoundSettings } from './sound-settings';
import { VerbDetails } from './verb-details';
import { VerbHistoryModal } from './verb-history-modal';

const PageContent = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 100%;
  background: #f5f5f5;

  > main {
    min-height: auto;
    flex: 1;
  }
`;

const Toolbar = styled.header<{ $overlay: boolean }>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: max(8px, 1vw) 2vw;

  small {
    margin-inline-end: auto;
    color: #686868;
    font-size: 0.8125rem;
    font-variant-numeric: tabular-nums;
  }

  @media (min-width: 42rem) and (min-height: 26rem) {
    position: ${({ $overlay }) => $overlay ? 'absolute' : 'static'};
    top: 0;
    right: 0;
    left: 0;
    z-index: 1;
  }
`;

const Exercise = styled(Layout.Content)`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 0;
`;

const Row = styled.form`
  position: relative;
  display: flex;
  align-items: center;
  font-size: max(1.25rem, 2.5vw);

  .ant-space-compact {
    height: max(2.25rem, 3vw);
  }

  .ant-space-compact .ant-input, .ant-space-compact .ant-btn {
    height: 100%;
    width: max(8rem, 15vw);
  }

  .ant-input {
    font-size: max(0.875rem, 1.3vw);
  }

  .ant-input.correct {
    background: rgba(33, 179, 5, 0.35);
  }

  .ant-space-compact .ant-btn {
    font-size: max(0.875rem, 1.5vw);
    line-height: 1;
  }

  &[aria-disabled='true'] {
    filter: grayscale(1);
  }

  .back {
    position: absolute;
    left: calc(100% + 1.1vw);
  }

  @media (max-width: 42rem) {
    width: 100%;
    padding: 0 1rem;
    flex-wrap: wrap;
    justify-content: center;
    row-gap: 0.75rem;

    .ant-space-compact {
      width: 100%;
    }

    .ant-space-compact .ant-input, .ant-space-compact .ant-btn {
      flex: 1;
      min-width: 0;
      width: 0;
    }

    .back {
      position: static;
    }
  }
`;

const Badge = styled.div`
  position: relative;
  margin-right: 1.1vw;
  padding: 0.5vw 2vw;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 0 13px rgba(0, 0, 0, 0.05);
  white-space: nowrap;

  &.word {
    line-height: 1;
    padding-left: max(1.4rem, 2vw);
    padding-bottom: 0.9vw;
  }

  button {
    position: absolute;
    top: 0;
    left: 0;
    transform: translate(-35%, -35%);
  }
`;

const Prompt = styled.div`
  width: max(8rem, 11vw);
  margin-right: 1.1vw;
  font-size: max(0.8rem, 1.1vw);
  text-align: center;
`;

const wordInputs = {
  translate: { label: 'Перевод', placeholder: 'translate' },
  simplePast: { label: 'Past Simple', placeholder: 'simple past' },
};

export function App() {
  const [modal, setModal] = useState<'verb' | 'matrix' | 'history' | 'sound' | 'hotkeys' | null>(null);
  const sentenceInput = useRef<InputRef>(null);
  const focusAfterWordCheck = useRef(false);
  const {
    quiz, stats, mistakes, values, correctness, firstSubmitted, firstDone, secondSubmitted,
    start, retry, showSetup, back, changeField, submitFirst, submitSecond,
  } = useUnit({
    quiz: $quiz,
    stats: $stats,
    mistakes: $mistakes,
    values: $values,
    correctness: $currentWordCorrectness,
    firstSubmitted: $isSubmittedFirstStep,
    firstDone: $isFirstStepDone,
    secondSubmitted: $isSubmittedSecondStep,
    start: quizStarted,
    retry: retryMistakes,
    showSetup: openSetup,
    back: previousSentence,
    changeField: fieldChanged,
    submitFirst: eventSubmittedFirstStep,
    submitSecond: eventSubmittedSecondStep,
  });

  useLayoutEffect(() => {
    if (focusAfterWordCheck.current && firstDone) sentenceInput.current?.focus();
    focusAfterWordCheck.current = false;
  }, [quiz, firstDone]);

  useEffect(() => {
    if (modal !== null) return;

    function handleSpace(event: KeyboardEvent) {
      if (event.key !== ' ' && event.code !== 'Space') return;
      if (event.defaultPrevented || event.isComposing || event.repeat) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

      const { target } = event;
      if (target instanceof HTMLElement && target.isContentEditable) return;
      if (target instanceof Element && target.closest(
        'input, textarea, select, button, a[href], summary, dialog, [role="button"], [role="textbox"], [role="slider"]',
      )) return;

      event.preventDefault();
      setModal('matrix');
    }

    window.addEventListener('keydown', handleSpace);
    return () => { window.removeEventListener('keydown', handleSpace); };
  }, [modal]);

  useEffect(() => {
    if (quiz.phase !== 'results') return;
    function fire(ratio: number, options: Options) {
      void confetti({
        origin: { y: 0.7 },
        disableForReducedMotion: true,
        ...options,
        particleCount: Math.floor(200 * ratio),
      });
    }
    fire(0.25, { spread: 26, startVelocity: 55 });
    fire(0.2, { spread: 60 });
    fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
    fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
    fire(0.1, { spread: 120, startVelocity: 45 });
  }, [quiz.phase]);

  const task = quiz.phase === 'active' ? quiz.plan[quiz.verbIndex] : undefined;
  const cell = task?.cells[quiz.tensesIndex];
  function closeModal() {
    setModal(null);
  }

  const page = (
    <PageContent>
      <Toolbar
        $overlay={Boolean(task)}
      >
        <small>v{packageInfo.version}</small>
        <Button
          type="primary"
          shape="round"
          aria-haspopup="dialog"
          aria-keyshortcuts="Space"
          title="Открыть таблицу времён (Пробел)"
          onClick={() => { setModal('matrix'); }}
        >
          ? Tenses Matrix
        </Button>
        <Button
          shape="round"
          onClick={() => { setModal('history'); }}
        >
          Статистика глаголов
        </Button>
        <Button
          shape="round"
          lang="en"
          aria-haspopup="dialog"
          onClick={() => { setModal('hotkeys'); }}
        >
          Hotkeys
        </Button>
      </Toolbar>
      {quiz.phase === 'setup' && (
        <QuizSetup
          maxSentences={maxSentencesPerVerb}
          onStart={start}
          onOpenSoundSettings={() => { setModal('sound'); }}
        />
      )}
      {quiz.phase === 'results' && (
        <QuizResults
          isRetry={quiz.mode === 'retry'}
          stats={stats}
          mistakes={mistakes}
          onRetry={retry}
          onSetup={showSetup}
        />
      )}
      {task && (
        <Exercise
          lang="ru"
        >
          <p>
            {quiz.verbIndex + 1}/{quiz.plan.length}
          </p>
          <Divider />
          <Row
            onSubmit={event => {
              event.preventDefault();
              if (!task.fields.length) return;
              focusAfterWordCheck.current = Boolean(cell);
              submitFirst();
            }}
          >
            <Badge
              className="word"
            >
              <span
                lang="en"
              >
                {task.verb.en}
              </span>
              <Button
                type="primary"
                htmlType="button"
                shape="circle"
                icon={<InfoCircleOutlined />}
                aria-label={`Справка о глаголе ${task.verb.en}`}
                onClick={() => { setModal('verb'); }}
              />
            </Badge>
            {task.fields.length > 0 && (
              <Space.Compact>
                {task.fields.map(field => (
                  <Input
                    key={field}
                    name={field}
                    aria-label={wordInputs[field].label}
                    placeholder={wordInputs[field].placeholder}
                    value={values[field]}
                    autoComplete="off"
                    size="large"
                    status={firstSubmitted && !correctness[field] ? 'error' : undefined}
                    aria-invalid={firstSubmitted && !correctness[field]}
                    className={firstSubmitted && correctness[field] ? 'correct' : undefined}
                    onChange={event => changeField({ key: field, value: event.target.value })}
                  />
                ))}
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  lang="en"
                >
                  check
                </Button>
              </Space.Compact>
            )}
          </Row>
          {cell && (
            <>
              <Divider />
              <Row
                aria-disabled={!firstDone}
                onSubmit={event => {
                  event.preventDefault();
                  if (firstDone) submitSecond();
                }}
              >
                <Badge>
                  {quiz.tensesIndex + 1} / {task.cells.length}
                </Badge>
                <Prompt
                  lang="en"
                >
                  {QuizMapTableCellNumberToTensesNaming[cell.tenseIndex]} with &quot;{cell.pronoun}&quot; pronoun
                </Prompt>
                <Space.Compact>
                  <Input
                    ref={sentenceInput}
                    name="usageInSentence"
                    aria-label="Предложение на английском"
                    placeholder="usage in sentence"
                    value={values.usageInSentence}
                    autoComplete="off"
                    disabled={!firstDone}
                    size="large"
                    status={secondSubmitted && !correctness.usageInSentence ? 'error' : undefined}
                    aria-invalid={secondSubmitted && !correctness.usageInSentence}
                    className={secondSubmitted && correctness.usageInSentence ? 'correct' : undefined}
                    onChange={event => changeField({ key: 'usageInSentence', value: event.target.value })}
                  />
                  <Button
                    type="primary"
                    htmlType="submit"
                    size="large"
                    disabled={!firstDone}
                    lang="en"
                  >
                    check
                  </Button>
                </Space.Compact>
                <Button
                  className="back"
                  htmlType="button"
                  size="large"
                  disabled={!firstDone || quiz.tensesIndex === 0}
                  onClick={back}
                >
                  Назад
                </Button>
              </Row>
            </>
          )}
        </Exercise>
      )}
    </PageContent>
  );

  return (
    <Layout>
      <div
        className="page-scroll"
        role="region"
        aria-label="Тренажёр глаголов"
        tabIndex={0}
      >
        {page}
      </div>
      {task && (
        <Dialog
          title={task.verb.en}
          open={modal === 'verb'}
          onClose={closeModal}
        >
          <VerbDetails
            verb={task.verb}
          />
        </Dialog>
      )}
      <Dialog
        title="Tenses Matrix"
        open={modal === 'matrix'}
        onClose={closeModal}
        width="fit-content"
        style={{ maxWidth: '70vw' }}
      >
        <img
          src={imageTensesMatrix}
          alt="Образование вопросов, утверждений и отрицаний в Future Simple, Present Simple и Past Simple"
          style={{ display: 'block', maxWidth: '100%', maxHeight: '70vh', maxBlockSize: '70dvh', margin: '0 auto' }}
        />
      </Dialog>
      <VerbHistoryModal
        open={modal === 'history'}
        onClose={closeModal}
      />
      <Dialog
        title="Hotkeys"
        open={modal === 'hotkeys'}
        onClose={closeModal}
        width={440}
      >
        <Hotkeys />
      </Dialog>
      <Dialog
        title="Настройки звука"
        open={modal === 'sound'}
        onClose={closeModal}
        width={420}
      >
        <SoundSettings />
      </Dialog>
    </Layout>
  );
}
